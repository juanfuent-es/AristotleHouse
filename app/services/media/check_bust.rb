module Media
  # Is this a GLB the scene can draw? Says what is wrong in the words of whoever exported it.
  class CheckBust
    MAX_BYTES = 25.megabytes
    # What GLTFLoader reads here: there is no Draco or KTX2 decoder in the site.
    EXTENSIONS = %w[EXT_meshopt_compression EXT_texture_webp EXT_texture_avif KHR_mesh_quantization KHR_texture_transform KHR_materials_unlit].freeze

    def self.call(path)
      size = File.size(path)
      raise InvalidFile, "The bust has to be a GLB file of up to 25 MB." unless size.between?(20, MAX_BYTES)
      scene = read(path, size)
      meshes = Array(scene["meshes"])
      raise InvalidFile, "The GLB has no mesh in it." if meshes.empty?
      if (Array(scene["buffers"]) + Array(scene["images"])).any? { |item| item["uri"].present? && !item["uri"].start_with?("data:") }
        raise InvalidFile, "The GLB points to other files. Export it with its textures embedded."
      end
      missing = Array(scene["extensionsRequired"]) - EXTENSIONS
      raise InvalidFile, "The GLB needs #{missing.to_sentence}, which the site does not read. Export it without that compression, or with Meshopt." if missing.any?
    end

    # GLB: a 12-byte header, then a JSON chunk that describes the scene.
    def self.read(path, size)
      File.open(path, "rb") do |file|
        magic, version, length, json_length, type = file.read(20).unpack("a4 V V V a4")
        unless magic == "glTF" && version == 2 && length == size && type == "JSON" && json_length <= size - 20
          raise InvalidFile, "The file is not a complete GLB (glTF 2.0)."
        end
        JSON.parse(file.read(json_length).force_encoding(Encoding::UTF_8)).tap { |scene| raise JSON::ParserError unless scene.is_a?(Hash) }
      end
    rescue JSON::ParserError
      raise InvalidFile, "The GLB is damaged. Export it again."
    end
    private_class_method :read
  end
end
