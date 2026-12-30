require "test_helper"

# The new site of docs/ARISTOTLE_HOUSE_CONTRACT.md, at the root of the exploration server,
# with its design system (/system) and the playground of its effects (/playground).
class SiteTest < ActionDispatch::IntegrationTest
  PAGES = %w[/welcome /house /services /about /work /contact /credentials /system /system/foundations /system/components /system/images /playground].freeze

  setup { sign_in(@admin = create_admin) }

  test "before launch only administrators see the site; everyone else gets the holding screen" do
    paths = PAGES + SiteContent.projects.map { |project| site_case_path(project) }
    with_coming_soon(true) do
      sign_out @admin
      paths.each do |path|
        get path
        assert_redirected_to coming_soon_path, path
      end
      sign_in User.create!(email: "daniel@example.com", password: "secret-123")
      get site_case_path("run-the-streets")
      assert_redirected_to coming_soon_path
    end
  end

  test "administrators see every page before launch" do
    with_coming_soon(true) do
      (PAGES + SiteContent.projects.map { |project| site_case_path(project) }).each do |path|
        get path
        assert_response :success, path
        assert_select "h1", 1, "#{path} has one h1"
        assert_select "main#content"
        assert_equal "noindex, nofollow", response.headers["X-Robots-Tag"], path
      end
    end
  end

  test "the old review addresses lead to the new ones" do
    get "/playground/home"
    assert_redirected_to "/"
    get "/playground/services"
    assert_redirected_to "/services"
    get "/playground/work/the-room-that-listened-back"
    assert_redirected_to "/work/the-room-that-listened-back"
  end

  test "the holding screen is the front, and keeps its own address" do
    with_coming_soon(false) do
      [root_path, coming_soon_path].each do |path|
        get path
        assert_select "h1", /Aristotle\s+House/
      end
    end
    get root_path(at: "13:00")
    assert_select "html.day"
    assert_equal 1.0, JSON.parse(css_select("[data-holding]").first["data-reading"]).dig("drive", "day")
    get root_path(at: "23:00")
    assert_select "html.night"
    assert_select "[data-ui=clock]"
    assert_select "main input", 0
    assert_select "main p", /Coming soon/
    assert_equal 24, JSON.parse(css_select("[data-holding]").first["data-hours"]).size
    assert_select "footer p", "Live colours from Dubai. Feel them."
    assert_select "main p", /Coming soon/
    assert_select "footer", /25\.2048° N 55\.2708° E/
  end

  test "an unknown case is not found" do
    get site_case_path("nope")
    assert_response :not_found
  end

  test "texts come from config/content word for word" do
    get site_home_path
    assert_select "h1", "Where experience becomes understanding."
    assert_select "h2", "Felt first. Then understood."
    get site_case_path("the-room-that-listened-back")
    assert_select "h1", "The room that listened back"
    assert_select "h2", /01 · challenge/
    assert_match "SAMPLE NUMBERS", response.body
  end

  test "words given to a real person stay private until they approve them" do
    daniel = Artist.create!(name: "Daniel Zacatenco", role: "Photography", published: true)
    daniel.contributions.create!(project_slug: "run-the-streets", contribution: "Photography")
    sign_out @admin
    with_coming_soon(false) do
      get site_case_path("run-the-streets")
      assert_select "dd", "Jungle Beige"
      assert_no_match "leave room for it", response.body
      assert_select "[data-heat-scrub-value]", 1
      assert_select "img[src*=puma-rooftop]"
    end
    sign_in @admin
    get site_case_path("run-the-streets")
    assert_select "h1", "Run the Streets"
    assert_select "h2[id^=beat-]", 4
    assert_select "section[aria-labelledby^=beat-] a[href=?]", "/house/daniel-zacatenco", 3
    assert_select "video[data-film-target='video'][src='/static/editor/run-the-streets.mp4']"
    assert_no_match(/to approve/i, response.body)
  end

  test "pages carry no style attributes and every image has its size and alt" do
    PAGES.each do |path|
      get path
      assert_no_match(/\sstyle="/, response.body, path)
      assert_no_match(/<style/, response.body, path)
      assert_select "img:not([width])", 0, path
      assert_select "img:not([alt])", 0, path
    end
  end
end
