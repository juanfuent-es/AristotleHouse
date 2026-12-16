# What an artist did in a project of config/content/projects.yml.
class Contribution < ApplicationRecord
  belongs_to :artist

  validates :project_slug, inclusion: { in: ->(_) { SiteContent.projects.map(&:slug) } }, uniqueness: { scope: :artist_id }
  validates :contribution, length: { maximum: 80 }

  def project = SiteContent.project(project_slug)
end
