require "test_helper"

class ArtistsTest < ActionDispatch::IntegrationTest
  def bust = Rack::Test::UploadedFile.new(Rails.public_path.join("models/aristotle_1k_webp.glb"), "model/gltf-binary")

  def create_artist(**attributes) = Artist.create!({ name: "Ana Ruiz", role: "Photographer", published: true }.merge(attributes))

  test "an administrator adds a person, with bust and projects, and deletes them" do
    sign_in create_admin
    get new_admin_artist_path
    assert_response :success
    post admin_artists_path, params: {
      artist: { name: "Ana Ruiz", role: "Photographer", social_url: "https://instagram.com/ana", bust: bust, published: "1" },
      projects: { "projection-hall" => { selected: "1", contribution: "Photography" }, "heat-of-the-floor" => { selected: "0", contribution: "" } }
    }
    artist = Artist.find_by!(slug: "ana-ruiz")
    assert_redirected_to edit_admin_artist_path(artist)
    assert artist.bust?
    assert_equal ["projection-hall"], artist.contributions.map(&:project_slug)
    [admin_artists_path, edit_admin_artist_path(artist)].each do |path|
      get path
      assert_response :success
    end
    file = artist.bust.path
    delete admin_artist_path(artist)
    assert_not Artist.exists?(artist.id)
    assert_not File.exist?(file)
  end

  test "a wrong file is explained and nothing written is lost" do
    sign_in create_admin
    post admin_artists_path, params: { artist: { name: "Ana", role: "Photographer", bust: file_upload("sample.mp4", "video/mp4") }, projects: { "projection-hall" => { selected: "1", contribution: "Light" } } }
    assert_response :unprocessable_entity
    assert_select "[role=alert]"
    assert_select "input[name='artist[name]'][value=Ana]"
    assert_select "input[name='projects[projection-hall][contribution]'][value=Light]"
    assert_equal 0, Artist.count
  end

  test "visitors cannot reach the profiles in admin" do
    get admin_artists_path
    assert_redirected_to new_user_session_path
  end

  test "only the busts of published people are public" do
    artist = create_artist(bust: bust)
    get bust_path(artist.id)
    assert_response :success
    assert_equal "model/gltf-binary", response.media_type
    assert_match "public", response.headers["Cache-Control"]
    artist.update!(published: false)
    get bust_path(artist.id)
    assert_response :not_found
    get bust_path("nope")
    assert_response :not_found
  end

  test "a profile can have an account, kept private, and shows in About" do
    user = User.create!(email: "ana@example.com", password: "secret-123")
    artist = create_artist(user: user)
    assert_not Artist.new(name: "Other", role: "Light", user: user).valid?
    sign_in create_admin
    get site_artist_path(artist)
    assert_no_match user.email, response.body
    get site_about_path
    assert_select "a[href='#{site_artist_path(artist)}']", "Ana Ruiz"
    user.destroy!
    assert_nil artist.reload.user_id
  end

  test "the house, the person and the case show who is behind" do
    sign_in create_admin
    artist = create_artist(social_url: "https://instagram.com/ana")
    artist.contributions.create!(project_slug: "projection-hall", contribution: "Light")
    hidden = create_artist(name: "Not Yet", published: false)
    get site_house_path
    assert_select "#minds a[href='#{site_artist_path(artist)}']"
    assert_no_match hidden.name, response.body
    get site_artist_path(artist)
    assert_select "h1", "Ana Ruiz"
    assert_select "a[href='https://instagram.com/ana']"
    assert_select "a[href='#{site_case_path("projection-hall")}']"
    get site_case_path("projection-hall")
    assert_select "a[href='#{site_artist_path(artist)}']", /Light/
    get site_artist_path(hidden)
    assert_response :not_found
  end

  test "the old house keeps its page and its editor" do
    get "/house/edit"
    assert_redirected_to coming_soon_path
    sign_in create_admin
    get house_path
    assert_response :success
  end
end
