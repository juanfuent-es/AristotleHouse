module Site
  class PagesController < BaseController
    def home
      @page = SiteContent.home
      @phases = SiteContent.services.phases
      @about = SiteContent.about
      @projects = SiteContent.featured_projects
      @stats = SiteContent.stats(:home)
    end

    def services
      @page = SiteContent.services
    end

    def about
      @page = SiteContent.about
      @team = SiteContent.team
    end

    def contact
      @site = SiteContent.site
    end
  end
end
