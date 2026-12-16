# Private storage. BustsController decides who can read each file.
class BustUploader < CarrierWave::Uploader::Base
  storage :file

  def root = Rails.configuration.x.editorial.storage_root

  def store_dir = "busts/#{model.id}"

  def cache_dir = Rails.root.join("tmp/uploads").to_s

  def filename = ("bust.glb" if original_filename)

  def extension_allowlist = %w[glb]
end
