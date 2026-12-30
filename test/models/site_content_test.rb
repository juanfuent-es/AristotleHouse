require "test_helper"

class SiteContentTest < ActiveSupport::TestCase
  test "projects are ordered, read-only and linked by slug" do
    projects = SiteContent.projects
    assert_equal projects.map(&:position).sort, projects.map(&:position)
    assert projects.frozen?
    assert_equal "the-room-that-listened-back", projects.first.to_param
    assert_equal "+38%", projects.first.results.first.value
  end

  test "every image named in content exists with its size" do
    names = SiteContent.projects.flat_map { |project| [project.hero_image, project.field_image, *project.story.flat_map { |beat| [beat.image, *beat[:gallery]] }] }.compact
    names.each do |name|
      image = SiteContent.image(name)
      assert Rails.root.join("app/assets/images/ah/#{name}.webp").exist?, name
      assert image.width.positive?
    end
    assert_equal Dir[Rails.root.join("app/assets/images/ah/*.webp")].size, SiteContent.images.size
  end

  test "a case wraps around to the first" do
    assert_equal SiteContent.projects.first, SiteContent.next_project(SiteContent.projects.last)
  end

  test "unknown fields in a row are refused" do
    assert_raises(ArgumentError) { SiteContent::Stat.from("value" => "1", "colour" => "red") }
  end

  test "positioning content is flagged as sample" do
    assert SiteContent.sample?
    assert SiteContent.team.all?(&:sample)
  end
end
