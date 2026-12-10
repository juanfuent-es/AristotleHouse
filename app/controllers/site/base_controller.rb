module Site
  # The new site (docs/ARISTOTLE_HOUSE_CONTRACT.md). Controllers only load content and render.
  # While it is under review it is open to anyone with the link, never cached and never indexed.
  class BaseController < ApplicationController
    layout "site"
    skip_before_action :hold_until_launch
    before_action { @private = true }

    rescue_from SiteContent::NotFound, with: :render_not_found
  end
end
