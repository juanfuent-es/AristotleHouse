module Content
  # Where a page is seen and where it is edited. The new site took /house and /contact, so
  # those two are seen under /legacy; every page is still edited at its own address.
  module Location
    FIXED = %w[house contact privacy cookies terms].freeze
    LEGACY = %w[house contact].freeze

    def self.path(page)
      LEGACY.include?(page.slug) && !page.project? ? "/legacy/#{page.slug}" : address(page)
    end

    def self.edit_path(page) = "#{address(page)}/edit"

    def self.preview_path(page) = "#{address(page)}/preview"

    def self.address(page)
      page.project? ? "/projects/#{page.slug}" : "/#{page.slug}"
    end
    private_class_method :address
  end
end
