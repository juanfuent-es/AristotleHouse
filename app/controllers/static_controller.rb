class StaticController < ApplicationController
  skip_before_action :hold_until_launch, only: :holding

  # The face of the site, whatever the launch says. ?at=13:00 opens it at that hour in Dubai.
  def holding
    climate = Climate.known(params[:at])
    @day = climate.day?
    @reading = climate.as_json
    @hours = Climate.hours
    @holding = SiteContent.holding
    render :coming_soon, layout: "coming_soon"
  end

  def index
    @projects = Home::FeaturedProjectsQuery.call
  end

  def house
    @page = Page.static.published.find_by(slug: "house")
  end

  def contact
    @page = Page.static.published.find_by(slug: "contact")
  end

  def technology
    @preview_hour = params[:at].presence_in(%w[13:00 23:00])
    @reading = Climate.at(@preview_hour).as_json
  end
end
