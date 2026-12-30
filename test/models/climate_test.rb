require "test_helper"

class ClimateTest < ActiveSupport::TestCase
  setup { Climate::STORE.clear }
  teardown { Climate::STORE.clear }

  def store(series)
    Climate::STORE.write(Climate::KEY, Climate::Forecast.new(series: series, expires_at: 1.hour.from_now))
  end

  test "the sun follows Dubai" do
    assert_in_delta 88.2, Climate.new(Time.utc(2026, 6, 21, 8, 21)).sun, 0.5 # solar noon, June solstice
    assert_in_delta 41.4, Climate.new(Time.utc(2026, 12, 21, 8, 17)).sun, 0.6 # solar noon, December solstice
    assert_operator Climate.new(Time.utc(2026, 11, 23, 21)).sun, :<, -50
  end

  test "the page is ink or bone, never in between" do
    values = (0..95).map { |i| Climate.new(Time.utc(2026, 11, 23) + (i * 15).minutes).drive[:day] }
    assert_equal [0.0, 1.0], values.uniq.sort
  end

  test "weather moves between forecast hours" do
    now = Time.current.change(usec: 0)
    store [[now.to_i - 1800, 20.0, 50.0, 2.0, 0.0], [now.to_i + 1800, 30.0, 70.0, 4.0, 100.0]]
    assert_in_delta 25, Climate.new(now).weather[:temperature], 0.01
    assert_in_delta 0.5, Climate.new(now).drive[:cloud], 0.01
  end

  test "an old lock does not stop the forecast for good" do
    Climate::STORE.write("lock", true, expires_in: 20.seconds)
    assert_nil Climate.forecast
    travel 1.minute do
      Climate.forecast # whatever MET answers, something is stored and the wait is over
      assert Climate::STORE.read(Climate::KEY)
    end
  end

  test "a folder it cannot write to does not break the hour" do
    Dir.mktmpdir do |directory|
      File.chmod(0o555, directory)
      assert_kind_of ActiveSupport::Cache::MemoryStore, Climate.store_at(Pathname(directory).join("climate"))
    end
    Climate::STORE.define_singleton_method(:write) { |*, **| raise Errno::EACCES }
    assert_equal 1.0, Climate.at("13:00").as_json[:drive][:day]
  ensure
    Climate::STORE.singleton_class.remove_method(:write)
  end

  test "known only tells what is on disk" do
    assert_nil Climate.known.weather
    assert_nil Climate::STORE.read(Climate::KEY), "it asked MET"
    now = Time.current
    store [[now.to_i - 60, 30.0, 50.0, 2.0, 0.0], [now.to_i + 3600, 30.0, 50.0, 2.0, 0.0]]
    assert_in_delta 30, Climate.known.weather[:temperature], 0.01
  end

  test "six to six: the clock in Dubai decides day and night" do
    at = ->(clock) { Climate.new(Time.zone.parse("2026-12-21 #{clock}")) }
    assert_equal [0.0, 1.0, 1.0, 0.0], %w[05:59 06:00 17:59 18:00].map { |clock| at.(clock).drive[:day] }
    assert_in_delta 1, at.("18:00").drive[:horizon], 0.01
    assert_operator at.("12:00").drive[:horizon], :<, 0.01
    assert_equal %w[dawn day dusk night], %w[06:10 12:00 17:50 23:00].map { |clock| at.(clock).phase }
  end

  test "nothing is invented when there is no forecast" do
    store []
    json = Climate.now.as_json
    assert_nil json[:weather]
    assert_nil json[:source]
    assert_includes 0.0..1.0, json[:drive][:day]
  end

  test "a failed request keeps the last forecast and waits before trying again" do
    now = Time.current
    old = Climate::Forecast.new(series: [[now.to_i, 22.0, 50.0, 1.0, 0.0], [now.to_i + 3600, 22.0, 50.0, 1.0, 0.0]], expires_at: 1.minute.ago)
    Climate::STORE.write(Climate::KEY, old)
    calls = 0
    original = Climate.method(:request)
    Climate.define_singleton_method(:request) { |_| calls += 1; raise Errno::ECONNREFUSED }
    2.times { assert_equal 22.0, Climate.new(now).weather[:temperature] }
    assert_equal 1, calls
  ensure
    Climate.define_singleton_method(:request, original) if original
  end

  test "previews another hour and ignores nonsense" do
    store []
    assert_equal "13:30", Climate.at("13:30").as_json[:clock]
    assert_equal Climate.now.as_json[:clock], Climate.at("99:99<script>").as_json[:clock]
  end
end
