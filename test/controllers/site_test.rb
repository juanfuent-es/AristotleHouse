require "test_helper"

# The new site of docs/ARISTOTLE_HOUSE_CONTRACT.md, reviewed under /playground.
class SiteTest < ActionDispatch::IntegrationTest
  PAGES = %w[/playground /playground/home /playground/services /playground/about /playground/work /playground/contact].freeze

  test "anyone with the link sees every page, even before launch" do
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

  test "an unknown case is not found" do
    get site_case_path("nope")
    assert_response :not_found
  end

  test "texts come from config/content word for word" do
    get site_home_path
    assert_select "h1", "Where experience becomes understanding."
    assert_select "h2", "Felt first. Then understood."
    get site_case_path("the-room-that-listened-back")
    assert_select "h1", "The room that listened back."
    assert_match "SAMPLE NUMBERS", response.body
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
