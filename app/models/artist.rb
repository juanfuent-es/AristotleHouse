# Someone of the House: name, role, one social link and their bust. The account they sign
# in with, if they have one, is a User; its role decides what they can see.
class Artist < ApplicationRecord
  RESERVED = %w[edit preview].freeze # /house/edit belongs to the old fixed page

  belongs_to :user, optional: true
  has_many :contributions, dependent: :destroy
  mount_uploader :bust, BustUploader

  scope :ordered, -> { order(:position, :created_at) }
  scope :published, -> { where(published: true) }

  before_validation :set_slug, :set_position, on: :create
  normalizes :name, :role, with: ->(value) { value.squish }
  normalizes :social_url, with: ->(value) { value.strip.presence }

  validates :name, :role, presence: true, length: { maximum: 80 }
  validates :slug, presence: true, uniqueness: true, exclusion: { in: RESERVED }, format: { with: /\A[a-z0-9]+(-[a-z0-9]+)*\z/ }
  validates :position, numericality: { only_integer: true, in: 0..999 }
  validates :user_id, uniqueness: true, allow_nil: true
  validate :social_url_is_a_link
  validate :bust_can_be_drawn, if: :bust_changed?

  # Everyone published who worked on a project, in the order of the House.
  def self.of_project(slug)
    published.ordered.joins(:contributions).where(contributions: { project_slug: slug })
  end

  def to_param = slug_in_database || slug

  def crew_number = position.to_s.rjust(2, "0")

  def bust? = bust.present?

  # The badge asks for it, as it does with the team of the contract. Pending.
  def portrait = nil

  # "instagram.com/name" → "Instagram"
  def social_label
    return if social_url.blank?
    URI.parse(social_url).host.delete_prefix("www.").split(".")[-2].to_s.capitalize
  end

  def contribution_to(slug) = contributions.find { |item| item.project_slug == slug }

  # { slug => { "selected" => "1", "contribution" => "Light" } }, as the form sends it.
  def assign_projects(choices)
    transaction do
      SiteContent.projects.each do |project|
        choice = choices[project.slug] or next
        current = contribution_to(project.slug)
        if choice["selected"] == "1"
          (current || contributions.build(project_slug: project.slug)).update!(contribution: choice["contribution"].to_s.squish.first(80))
        elsif current
          contributions.destroy(current)
        end
      end
    end
  end

  private

  def set_slug
    return if slug.present?
    base = name.to_s.parameterize.presence or return
    taken = RESERVED.include?(base) || self.class.exists?(slug: base)
    self.slug = taken ? "#{base}-#{SecureRandom.hex(3)}" : base
  end

  def set_position
    self.position = self.class.maximum(:position).to_i + 1 if position.to_i.zero?
  end

  def social_url_is_a_link
    return if social_url.blank?
    uri = URI.parse(social_url)
    errors.add(:social_url, "has to be a full link, like https://instagram.com/name") unless uri.is_a?(URI::HTTP) && uri.host.to_s.include?(".")
  rescue URI::InvalidURIError
    errors.add(:social_url, "has to be a full link, like https://instagram.com/name")
  end

  def bust_can_be_drawn
    Media::CheckBust.call(bust.path) if bust.present?
  rescue Media::InvalidFile => error
    errors.add(:base, error.message)
  end
end
