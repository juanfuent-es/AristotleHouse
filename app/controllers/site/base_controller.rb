module Site
  # The new site (docs/ARISTOTLE_HOUSE_CONTRACT.md). Controllers only load content and render.
  # Until launch only administrators see it, everyone else gets the holding screen. Never cached, never indexed.
  class BaseController < ApplicationController
    layout "site"
    before_action { @private = true }

    rescue_from SiteContent::NotFound, with: :render_not_found
  end
end
