require "test_helper"

class ArtistTest < ActiveSupport::TestCase
  def create_artist(**attributes) = Artist.create!({ name: "Ana Ruiz", role: "Photographer" }.merge(attributes))

  def glb(scene, length: nil)
    json = scene.to_json
    json += " " * (-json.bytesize % 4)
    size = 20 + json.bytesize
    file = Tempfile.new(["bust", ".glb"], binmode: true)
    file.write(["glTF", 2, length || size, json.bytesize, "JSON"].pack("a4VVVa4"), json)
    file.flush
    file
  end

  test "people get a place and an address of their own" do
    first = create_artist
    second = create_artist
    assert_equal "ana-ruiz", first.slug
    assert_not_equal first.slug, second.slug
    assert_equal first.position + 1, second.position
    assert_not_equal "edit", create_artist(name: "Edit").slug
  end

  test "the social link is a web address and gives its own label" do
    assert_equal "Instagram", create_artist(social_url: " https://www.instagram.com/ana ").social_label
    assert_nil create_artist(social_url: "").social_label
    ["javascript:alert(1)", "instagram.com/ana", "https://", "no es un link"].each do |url|
      assert_not Artist.new(name: "Ana", role: "Photographer", social_url: url).valid?, url
    end
  end

  test "projects are assigned, described and taken away" do
    artist = create_artist
    artist.assign_projects("projection-hall" => { "selected" => "1", "contribution" => " Light " }, "unknown" => { "selected" => "1" })
    assert_equal [["projection-hall", "Light"]], artist.reload.contributions.pluck(:project_slug, :contribution)
    artist.assign_projects("projection-hall" => { "selected" => "0" })
    assert_empty artist.reload.contributions
  end

  test "only published people sign a project, in the order of the House" do
    people = [create_artist(position: 9, published: true), create_artist(position: 3, published: true), create_artist(position: 1)]
    people.each { |artist| artist.contributions.create!(project_slug: "projection-hall") }
    assert_equal [people[1], people[0]], Artist.of_project("projection-hall").to_a
  end

  test "the House's own bust passes the check" do
    assert_nothing_raised { Media::CheckBust.call(Rails.public_path.join("models/aristotle_1k_webp.glb").to_s) }
  end

  test "a bust the scene cannot draw is refused with the reason" do
    mesh = { asset: { version: "2.0" }, meshes: [{}] }
    { mesh.merge(meshes: []) => /no mesh/, mesh.merge(extensionsRequired: ["KHR_draco_mesh_compression"]) => /draco/, mesh.merge(images: [{ uri: "skin.png" }]) => /embedded/ }.each do |scene, reason|
      assert_match reason, assert_raises(Media::InvalidFile) { Media::CheckBust.call(glb(scene).path) }.message
    end
    assert_raises(Media::InvalidFile) { Media::CheckBust.call(glb(mesh, length: 9999).path) }
    assert_raises(Media::InvalidFile) { Media::CheckBust.call(file_fixture("sample.mp4").to_s) }
  end
end
