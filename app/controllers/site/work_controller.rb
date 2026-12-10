module Site
  class WorkController < BaseController
    def index
      @work = SiteContent.site.work
      @projects = SiteContent.projects
    end

    def show
      @project = SiteContent.project(params[:slug])
      @next = SiteContent.next_project(@project)
    end
  end
end
