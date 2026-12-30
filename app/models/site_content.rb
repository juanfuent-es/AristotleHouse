# Read-only content of the new site, from YAML in config/content (contract, section 6.4).
#
# Projects, team members, stats and services are value objects with the fields of the
# future ActiveRecord models, so views keep working when the YAML becomes a database.
# Page texts are frozen entries read with methods (`page.hero.title`) or, when optional,
# with brackets (`page.hero[:aside]`).
#
# Everything marked `sample: true` is positioning content: fine to show, easy to replace.
class SiteContent
  DIR = Rails.root.join("config/content")

  class NotFound < StandardError; end

  # A frozen, recursive view of a YAML hash.
  class Entry
    def self.wrap(value)
      case value
      when Hash then new(value)
      when Array then value.map { |item| wrap(item) }.freeze
      else value.freeze
      end
    end

    def initialize(hash)
      @values = hash.to_h { |key, value| [key.to_sym, self.class.wrap(value)] }.freeze
      freeze
    end

    def [](key) = @values[key.to_sym]
    def key?(key) = @values.key?(key.to_sym)
    def to_h = @values

    def method_missing(name, *args)
      return @values[name] if args.empty? && @values.key?(name)
      super
    end

    def respond_to_missing?(name, include_private = false) = @values.key?(name) || super
  end

  module Record
    # Builds the record from a YAML row: unknown keys are refused, missing ones are nil.
    def from(row)
      row = row.symbolize_keys
      unknown = row.keys - members
      raise ArgumentError, "#{name}: unknown fields #{unknown.join(", ")}" if unknown.any?
      new(**members.index_with { nil }.merge(row))
    end
  end

  Stat = Data.define(:value, :label, :context, :sample) do
    extend Record
  end

  Service = Data.define(:phase, :name, :position) do
    extend Record
  end

  TeamMember = Data.define(:name, :role, :studio, :portrait, :crew_number, :sample) do
    extend Record
  end

  Project = Data.define(
    :slug, :title, :client, :kind, :year, :city, :summary, :hero_image, :field_image, :gallery,
    :challenge, :idea, :execution, :results, :quote, :readouts, :notes, :film, :credits,
    :sample, :featured, :position
  ) do
    extend Record

    def self.from(row)
      project = super
      project.with(
        gallery: Array(project.gallery).freeze,
        readouts: Array(project.readouts).freeze,
        results: Array(project.results).map { |result| Stat.from(result.merge("sample" => project.sample)) }.freeze,
        quote: project.quote && Entry.wrap(project.quote),
        notes: Entry.wrap(Array(project.notes)),
        credits: Entry.wrap(Array(project.credits))
      )
    end

    # Words given to a real person stay out of the public page until they approve them.
    def notes_for(drafts:) = drafts ? notes : notes.reject { |note| note[:draft] }

    def to_param = slug
  end

  Image = Data.define(:name, :family, :width, :height, :alt) do
    extend Record
  end

  class << self
    def site = entry("site")
    def home = entry("home")
    def about = entry("about")
    def holding = entry("holding")
    def house = entry("house")

    def services
      cached("services") do |data|
        phases = data.fetch("phases").map do |phase|
          items = phase.fetch("items").each_with_index.map do |item, index|
            Service.from("phase" => phase.fetch("phase"), "name" => item, "position" => index + 1)
          end
          Entry.new(phase.except("items").merge("items" => items))
        end
        Entry.new(data.except("phases").merge("phases" => phases))
      end
    end

    def projects
      cached("projects") do |rows|
        rows.map { |row| Project.from(row) }.sort_by(&:position).freeze
      end
    end

    def featured_projects(limit = 3) = projects.select(&:featured).first(limit)

    def project(slug)
      projects.find { |project| project.slug == slug } or raise NotFound, slug
    end

    def next_project(project)
      list = projects
      list[(list.index(project) + 1) % list.size]
    end

    def team
      cached("team") { |rows| rows.map { |row| TeamMember.from(row) }.freeze }
    end

    # Stats are grouped by where they appear (`stats(:home)`).
    def stats(group)
      cached("stats") do |groups|
        groups.transform_values { |rows| rows.map { |row| Stat.from(row) }.freeze }.symbolize_keys.freeze
      end.fetch(group.to_sym)
    end

    def images
      cached("images") do |rows|
        rows.map { |name, row| Image.from(row.merge("name" => name)) }.freeze
      end
    end

    def image(name)
      images.find { |image| image.name == name.to_s } or raise NotFound, "image #{name}"
    end

    # True while any content is still positioning content (contract, 6.4).
    def sample?
      projects.any?(&:sample) || team.any?(&:sample) || stats(:home).any?(&:sample)
    end

    private

    def entry(name)
      cached(name) { |data| Entry.wrap(data) }
    end

    # Files are read once per process; in development and test they are read again
    # whenever they change.
    def cached(name)
      path = DIR.join("#{name}.yml")
      @cache ||= {}
      stamp = Rails.env.local? ? File.mtime(path) : nil
      hit = @cache[name]
      return hit[:value] if hit && hit[:stamp] == stamp

      value = yield YAML.safe_load_file(path)
      @cache[name] = { stamp:, value: }
      value
    end
  end
end
