module Site
  class PagesController < BaseController
    def home
      @page = SiteContent.home
      @climate = Climate.known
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
      @team = Artist.published.ordered.to_a.presence || SiteContent.team
    end

    # The Credentials deck as a page: the agency's story in chapters, built from the
    # contract's texts and the site's own sections and treatments.
    def credentials
      @site = SiteContent.site
      @home = SiteContent.home
      @about = SiteContent.about
      @services = SiteContent.services
      @phases = @services.phases
      @projects = SiteContent.featured_projects
      @stats = SiteContent.stats(:home)
      @team = SiteContent.team
    end

    def contact
      @site = SiteContent.site
    end
  end
end
