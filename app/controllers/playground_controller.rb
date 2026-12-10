# The playground: the site's heat programs running live with every setting on a panel,
# so the client and the studio can try images, palettes and type before they reach a page.
class PlaygroundController < Site::BaseController
  # Which images each program is tried on first; any image of the site can be picked.
  FIRST = {
    thermal: %w[heat-hand-reach marble-thinker field-red-stage heat-portrait marble-bust-night field-crowd-mono],
    isotherm: %w[heat-crowd-map heat-crowd-pixel heat-walkers field-crowd-mono heat-minds]
  }.freeze

  def index
    names = SiteContent.images.map(&:name)
    @images = FIRST.transform_values do |first|
      (first + (names - first)).map { |name| { name:, src: helpers.image_path("ah/#{name}.webp") } }
    end
  end
end
