# Variants of the new site's components (contract, 6.3). Each map holds complete,
# literal Tailwind class strings: Tailwind only finds classes written out in full,
# so never build one by interpolation. Components live in app/views/components.
module ComponentsHelper
  FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus".freeze
  FORCED_FOCUS = "outline-2 outline-offset-2 outline-focus".freeze

  # Elements that rise into place, like heat (contract, 8: in-view).
  IN_VIEW = "transition duration-slow ease-ah data-pending:translate-y-6 data-pending:opacity-0 motion-reduce:transition-none".freeze

  BUTTON_BASE = "group/arrow inline-flex min-h-11 items-center justify-center gap-3 rounded-none border px-5.5 py-3.5 text-readout uppercase transition-colors duration-fast ease-ah focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus".freeze
  BUTTON_VARIANTS = {
    primary: "border-transparent bg-fg text-surface",
    spectrum: "border-transparent bg-spectrum bg-origin-border text-ink",
    ghost: "border-line-strong text-fg hover:bg-fg hover:text-surface"
  }.freeze
  # States forced for the Playground's static examples.
  BUTTON_FORCED_HOVER = {
    primary: "border-transparent bg-fg text-surface",
    spectrum: "border-transparent bg-spectrum bg-origin-border text-ink",
    ghost: "border-line-strong bg-fg text-surface"
  }.freeze
  BUTTON_STATES = {
    default: "",
    hover: "",
    focus: FORCED_FOCUS,
    disabled: "pointer-events-none opacity-40"
  }.freeze
  ARROW = {
    default: "transition-transform duration-fast ease-ah group-hover/arrow:translate-x-1 motion-reduce:transition-none",
    hover: "translate-x-1"
  }.freeze

  ARROW_LINK = {
    default: "group/arrow inline-flex min-h-11 items-center gap-2 text-small text-fg underline decoration-line decoration-1 underline-offset-4 transition-colors duration-fast ease-ah hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    hover: "group/arrow inline-flex min-h-11 items-center gap-2 text-small text-fg underline decoration-accent decoration-1 underline-offset-4",
    focus: "group/arrow inline-flex min-h-11 items-center gap-2 text-small text-fg underline decoration-line decoration-1 underline-offset-4 outline-2 outline-offset-2 outline-focus"
  }.freeze

  READOUT_BASE = "inline-flex items-center gap-2 whitespace-nowrap rounded-chip px-2.5 py-1.5 text-readout uppercase".freeze
  READOUT_TONES = {
    solid: "bg-chip text-chip-fg",
    outline: "border border-line-strong text-fg",
    heat: "bg-heat text-ink",
    on_photo: "bg-black text-bone"
  }.freeze

  DOT_TONES = {
    cold: "bg-lyceum",
    cool: "bg-lavender",
    warm: "bg-signal",
    hot: "bg-ember",
    heat: "bg-heat"
  }.freeze
  DOT_SIZES = { sm: "size-2", md: "size-3", lg: "size-16" }.freeze

  # Before, during, after: cold to hot (contract, 3.7).
  PHASE_TONES = { before: :cold, during: :warm, after: :hot }.freeze
  # The four readings warm up step by step (contract, 7.2 MethodStep).
  METHOD_TONES = { 1 => :cold, 2 => :cool, 3 => :warm, 4 => :hot }.freeze

  SPECTRUM_SIZES = {
    h3: "font-display text-h3",
    h2: "font-display text-h2 uppercase",
    h1: "font-display text-h1",
    display: "font-display text-display",
    mega: "font-display text-mega"
  }.freeze

  LOGO_FILES = {
    [:wordmark, :bone] => "ah/logo/wordmark-bone.svg",
    [:wordmark, :ink] => "ah/logo/wordmark-ink.svg",
    [:stacked, :bone] => "ah/logo/stacked-bone.svg",
    [:monogram, :bone] => "ah/logo/monogram-bone.svg"
  }.freeze
  # Intrinsic size of each artwork (its SVG viewBox), so the page reserves its space.
  LOGO_DIMENSIONS = { wordmark: [567, 44], stacked: [169, 147], monogram: [74, 74] }.freeze
  LOGO_SIZES = {
    wordmark: { md: "h-3.5 w-auto md:h-4" },
    stacked: { md: "h-28 w-auto md:h-40" },
    monogram: { sm: "size-8", md: "size-12" }
  }.freeze

  # Main navigation: the current page reads in the accent.
  NAV_LINKS = {
    bar: { default: "text-fg hover:text-accent", current: "text-accent" },
    menu: { default: "text-bone", current: "text-lavender" }
  }.freeze

  RULE = { line: "border-0 border-t border-line", strong: "border-0 border-t border-line-strong" }.freeze

  # Page sections: a theme of their own, or the accent fill (contract, 3.2 and 9.3).
  SECTION_SURFACES = {
    inherit: "",
    night: "bg-surface text-fg",
    day: "bg-surface text-fg",
    accent: "bg-accent-fill text-bone"
  }.freeze
  SECTION_SPACING = {
    section: "py-section",
    top: "pt-section",
    bottom: "pb-section",
    header: "pt-32 pb-section md:pt-40",
    none: ""
  }.freeze

  STAT_SIZES = {
    md: "font-display text-h1 text-fg",
    lg: "font-display text-mega text-spectrum"
  }.freeze

  # The header is fixed on the site and sits in the flow in the Playground.
  HEADER_POSITIONS = { fixed: "fixed inset-x-0 top-0 z-40", static: "relative" }.freeze

  CONTACT_TONES = {
    theme: %w[text-fg-muted text-fg],
    ink: %w[text-ink text-ink]
  }.freeze

  # Pay for the minds: the three column titles (contract, 9.1).
  TITLE_TONES = {
    lyceum: "text-lyceum",
    spectrum: "text-spectrum box-decoration-clone",
    signal: "text-signal"
  }.freeze

  # Work grid: 7 + 5, then 5 + 7 (contract, 9.4).
  WORK_GRID = [
    ["lg:col-span-7", :wide],
    ["lg:col-span-5", :tall],
    ["lg:col-span-5", :tall],
    ["lg:col-span-7", :wide]
  ].freeze

  # Plates: a collage of the case's photos (contract, 9.5).
  PLATES = [
    "lg:col-span-5",
    "lg:col-span-4 lg:col-start-8 lg:mt-section",
    "lg:col-span-7 lg:col-start-2",
    "lg:col-span-4 lg:col-start-9 lg:-mt-section"
  ].freeze

  # Crew badges hang at different heights.
  CREW_OFFSETS = [0, 2, 1, 2].freeze

  # Line-up: names alternate between the text colour and the accent.
  LINEUP_TONES = %w[text-fg text-accent].freeze

  PROJECT_CARD_RATIOS = { tall: "aspect-4/5", wide: "aspect-video" }.freeze

  CREW_CORDS = { 0 => "h-10", 1 => "h-20", 2 => "h-30" }.freeze

  QUOTE_TONES = {
    plain: "text-fg",
    spectrum_card: "min-h-120 justify-end bg-spectrum-rise p-8 text-ink md:p-12"
  }.freeze

  # HeatField places chips on a fixed 12 × 12 grid (contract, 7.2) instead of
  # inline positions: column and row start classes, 1 to 12.
  GRID_COLUMNS = %w[col-start-1 col-start-2 col-start-3 col-start-4 col-start-5 col-start-6 col-start-7 col-start-8 col-start-9 col-start-10 col-start-11 col-start-12].freeze
  GRID_ROWS = %w[row-start-1 row-start-2 row-start-3 row-start-4 row-start-5 row-start-6 row-start-7 row-start-8 row-start-9 row-start-10 row-start-11 row-start-12].freeze
  # Where readouts land when content gives none.
  FIELD_PLACEMENTS = [[2, 3], [8, 2], [4, 8], [9, 7], [6, 5], [2, 10]].freeze

  def button_classes(variant: :primary, state: :default, classes: "")
    colours = state == :hover ? BUTTON_FORCED_HOVER.fetch(variant) : BUTTON_VARIANTS.fetch(variant)
    [BUTTON_BASE, colours, BUTTON_STATES.fetch(state), classes].compact_blank.join(" ")
  end

  def arrow_classes(state = :default) = ARROW.fetch(state == :hover ? :hover : :default)
  def arrow_link_classes(state = :default) = ARROW_LINK.fetch(state)
  def readout_classes(tone) = "#{READOUT_BASE} #{READOUT_TONES.fetch(tone)}"
  def dot_classes(tone, size) = "inline-block shrink-0 rounded-full #{DOT_TONES.fetch(tone)} #{DOT_SIZES.fetch(size)}"
  def spectrum_classes(size) = "#{SPECTRUM_SIZES.fetch(size)} text-spectrum box-decoration-clone"
  def rule_classes(variant) = RULE.fetch(variant)
  def stat_classes(size) = STAT_SIZES.fetch(size)
  def section_classes(surface, spacing) = [SECTION_SURFACES.fetch(surface), SECTION_SPACING.fetch(spacing)].compact_blank.join(" ")

  def nav_link_classes(place, route) = NAV_LINKS.fetch(place).fetch(current_route?(route) ? :current : :default)

  def logo_path(variant, tone)
    LOGO_FILES.fetch([variant, tone]) { raise ArgumentError, "No #{tone} #{variant} logo yet (pending artwork)" }
  end

  def field_position(x, y) = "#{GRID_COLUMNS.fetch(x - 1)} #{GRID_ROWS.fetch(y - 1)}"

  # Readouts for HeatField: strings get the fixed placements, hashes keep theirs.
  def field_readouts(readouts)
    Array(readouts).each_with_index.map do |readout, index|
      next readout.to_h.symbolize_keys if readout.respond_to?(:to_h) && !readout.is_a?(String)
      x, y = FIELD_PLACEMENTS.fetch(index % FIELD_PLACEMENTS.size)
      { text: readout, x:, y: }
    end
  end

  # Every image of the new site: intrinsic size, alt text, lazy unless it is the hero.
  def ah_image(name, classes: "", priority: false, alt: nil)
    image = SiteContent.image(name)
    image_tag "ah/#{image.name}.webp",
      alt: alt.nil? ? image.alt : alt,
      width: image.width,
      height: image.height,
      class: classes,
      loading: priority ? "eager" : "lazy",
      fetchpriority: priority ? "high" : nil,
      decoding: "async"
  end

  def site_route(name) = public_send(:"site_#{name}_path")

  def current_route?(name) = request.path == site_route(name) || request.path.start_with?("#{site_route(name)}/")
end
