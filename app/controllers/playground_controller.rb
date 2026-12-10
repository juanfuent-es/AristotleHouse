# The review page of the design system (contract, section 9.7). Same access as the new site.
class PlaygroundController < Site::BaseController
  before_action { @chrome = false }

  def index
    @site = SiteContent.site
    @projects = SiteContent.projects
    @team = SiteContent.team
    @stats = SiteContent.stats(:home)
    @phases = SiteContent.services.phases
    @about = SiteContent.about
    @images = SiteContent.images
  end
end
