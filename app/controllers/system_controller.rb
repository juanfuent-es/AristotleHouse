# The design system, page by page (contract, 9.7, split on 2026-12-10): foundations,
# components and images, each with the system's own bar. Same access as the new site.
class SystemController < Site::BaseController
  PAGES = {
    "foundations" => ["Foundations", [%w[colors Colours], %w[gradients Gradients], %w[type Type], %w[grid Grid], %w[motion Motion]]],
    "components" => ["Components", [%w[primitives Primitives], %w[treatments Treatments], %w[compounds Compounds]]],
    "images" => ["Images", [%w[images Families]]]
  }.freeze

  before_action { @chrome = false }
  before_action :load_content

  def index
    @page = nil
  end

  def show
    @page = params[:page]
    render @page
  end

  private

  def load_content
    @site = SiteContent.site
    @projects = SiteContent.projects
    @team = SiteContent.team
    @stats = SiteContent.stats(:home)
    @phases = SiteContent.services.phases
    @about = SiteContent.about
    @images = SiteContent.images
  end
end
