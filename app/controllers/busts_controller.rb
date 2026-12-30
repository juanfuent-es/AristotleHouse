# The 3D file of an artist. Visitors read those of published artists; the address carries
# the version, so browsers can keep it.
class BustsController < ApplicationController
  skip_before_action :hold_until_launch

  def show
    artist = Artist.find(params[:id])
    return head(:not_found) unless artist.bust? && (artist.published? || sees_all?) && File.file?(artist.bust.path)
    expires_in 1.year, public: true, immutable: true
    response.headers["X-Content-Type-Options"] = "nosniff"
    send_file artist.bust.path, type: "model/gltf-binary", disposition: "inline"
  rescue ActiveRecord::RecordNotFound
    head :not_found
  end
end
