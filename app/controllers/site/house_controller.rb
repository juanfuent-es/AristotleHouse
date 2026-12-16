module Site
  # The House: the scroll narrative (index) and each of its people (show).
  class HouseController < BaseController
    def index
      @page = SiteContent.house
      @about = SiteContent.about
      @home = SiteContent.home
      @phases = SiteContent.services.phases
      @artists = Artist.published.ordered.to_a
    end

    def show
      @artist = Artist.published.find_by(slug: params[:slug]) or return render_not_found
      @contributions = @artist.contributions.sort_by { |item| item.project.position }
    end
  end
end
