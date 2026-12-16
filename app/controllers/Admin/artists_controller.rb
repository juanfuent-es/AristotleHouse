# The people of the House: profile, bust and the projects each one worked on.
class Admin::ArtistsController < Admin::BaseController
  before_action :set_artist, only: %i[edit update destroy]

  def index
    @artists = Artist.ordered.includes(:contributions)
  end

  def new
    @artist = Artist.new
  end

  def edit; end

  def create
    @artist = Artist.new(artist_params)
    persist("“#{@artist.name}” joined the House.", :new)
  end

  def update
    @artist.assign_attributes(artist_params)
    persist("Saved.", :edit)
  end

  def destroy
    @artist.destroy!
    redirect_to admin_artists_path, status: :see_other, notice: "“#{@artist.name}” was deleted."
  end

  private

  def persist(notice, form)
    saved = Artist.transaction { @artist.save && (@artist.assign_projects(project_params) || true) }
    return redirect_to(edit_admin_artist_path(@artist), status: :see_other, notice: notice) if saved
    render form, status: :unprocessable_entity
  end

  def set_artist
    @artist = Artist.find_by!(slug: params[:id])
  end

  def artist_params
    params.require(:artist).permit(:name, :role, :social_url, :bust, :remove_bust, :position, :published)
  end

  def project_params
    slugs = SiteContent.projects.map(&:slug)
    params.fetch(:projects, {}).permit(slugs.index_with { %i[selected contribution] }).to_h
  end
end
