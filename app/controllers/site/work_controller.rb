module Site
  class WorkController < BaseController
    def index
      @work = SiteContent.site.work
      @projects = SiteContent.projects
    end

    def show
      @project = SiteContent.project(params[:slug])
      @next = SiteContent.next_project(@project)
      @artists = Artist.of_project(@project.slug).includes(:contributions).to_a
      @notes = @project.notes_for(drafts: sees_all?)
    end
  end
end
