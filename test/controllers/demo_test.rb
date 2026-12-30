require "test_helper"

# The demo (config/initializers/site.rb): anyone looks, only administrators change things.
class DemoTest < ActionDispatch::IntegrationTest
  setup do
    Rails.configuration.x.site.demo = true
    Climate::STORE.write(Climate::KEY, Climate::Forecast.new(series: [], expires_at: 1.hour.from_now))
    @image = create_image
    @draft = create_draft(title: "Hidden case")
    @artist = Artist.create!(name: "Ana Ruiz", role: "Photographer")
    create_static("house")
  end

  test "everything can be seen without signing in, and only the front is indexed" do
    ["/welcome", "/work/run-the-streets", "/projects", "/projects/new", "/projects/hidden-case/edit", "/projects/hidden-case/preview", "/house/edit",
     "/home", "/technology", "/admin", "/admin/artists", "/admin/artists/new", "/admin/artists/ana-ruiz/edit",
     "/admin/images", "/admin/images/#{@image.id}", "/admin/videos", "/editor/images", "/editor/images/#{@image.id}/preview"].each do |path|
      get path
      assert_response :success, path
      assert_equal "noindex, nofollow", response.headers["X-Robots-Tag"], path
    end
    get "/projects/hidden-case"
    assert_redirected_to "/projects/hidden-case/edit"
    get "/"
    assert_select "h1", /Aristotle\s+House/
    assert_nil response.headers["X-Robots-Tag"]
  end

  test "changing anything still needs an administrator" do
    [-> { delete admin_image_path(@image) }, -> { delete admin_artist_path(@artist) },
     -> { post admin_images_path, params: { image: { title: "No" } } }, -> { patch admin_artist_path(@artist), params: { artist: { name: "No" } } },
     -> { patch editor_page_draft_path(@draft), params: { page: { title: "No" } } }, -> { post editor_page_publication_path(@draft) }].each do |attempt|
      instance_exec(&attempt)
      assert_redirected_to new_user_session_path
    end
    assert Image.exists?(@image.id)
    assert_equal "Ana Ruiz", @artist.reload.name
    assert_not @draft.reload.published?
  end
end
