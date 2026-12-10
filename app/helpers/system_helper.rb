# What the Playground shows of the tokens (contract, 3 and 9.7). Class strings are
# literal so Tailwind finds them; the values mirror app/assets/tailwind/site.css.
module PlaygroundHelper
  BRAND_COLORS = [
    { token: "ink", hex: "#0b0a0f", swatch: "bg-ink", use: "Night ground; text on light grounds" },
    { token: "black", hex: "#000000", swatch: "bg-black", use: "Photography, chips on photos, black logo" },
    { token: "bone", hex: "#f2efe8", swatch: "bg-bone", use: "Day ground; text on ink" },
    { token: "paper", hex: "#faf9f5", swatch: "bg-paper", use: "Raised surface on bone" },
    { token: "lyceum", hex: "#4b2ef5", swatch: "bg-lyceum", use: "Brand violet. Never text on ink" },
    { token: "lavender", hex: "#c7b8ff", swatch: "bg-lavender", use: "Accent text on ink" },
    { token: "signal", hex: "#ff4fb4", swatch: "bg-signal", use: "The dot ●, focus on ink. Never small text on bone" },
    { token: "ember", hex: "#ff7a5c", swatch: "bg-ember", use: "Third step of the spectrum" },
    { token: "heat", hex: "#ffefc2", swatch: "bg-heat", use: "Hottest point; hot chips" },
    { token: "smoke", hex: "#8e8a99", swatch: "bg-smoke", use: "Secondary text on ink" },
    { token: "mist", hex: "#a9a4b0", swatch: "bg-mist", use: "Tertiary text on ink" },
    { token: "stone", hex: "#5a5766", swatch: "bg-stone", use: "Secondary text on bone" },
    { token: "graphite", hex: "#2a2635", swatch: "bg-graphite", use: "Raised surface at night" },
    { token: "line-night", hex: "#3a3644", swatch: "bg-line-night", use: "Rules on ink (decorative)" },
    { token: "line-day", hex: "#d9d4ca", swatch: "bg-line-day", use: "Rules on bone (decorative)" }
  ].freeze

  SEMANTIC_COLORS = [
    { token: "surface", swatch: "bg-surface", night: "ink", day: "bone", use: "Page or section ground" },
    { token: "surface-raised", swatch: "bg-surface-raised", night: "graphite", day: "paper", use: "Cards and panels" },
    { token: "fg", swatch: "bg-fg", night: "bone", day: "ink", use: "Main text" },
    { token: "fg-muted", swatch: "bg-fg-muted", night: "smoke", day: "stone", use: "Secondary text, metadata" },
    { token: "fg-soft", swatch: "bg-fg-soft", night: "mist", day: "stone", use: "Captions, notes" },
    { token: "accent", swatch: "bg-accent", night: "lavender", day: "lyceum", use: "Accent text, active links" },
    { token: "accent-fill", swatch: "bg-accent-fill", night: "lyceum", day: "lyceum", use: "Accent fills" },
    { token: "line", swatch: "bg-line", night: "line-night", day: "line-day", use: "Rules and decorative borders" },
    { token: "line-strong", swatch: "bg-line-strong", night: "bone", day: "ink", use: "Button and control borders" },
    { token: "chip", swatch: "bg-chip", night: "bone", day: "ink", use: "Data chip ground" },
    { token: "chip-fg", swatch: "bg-chip-fg", night: "ink", day: "bone", use: "Data chip text" },
    { token: "focus", swatch: "bg-focus", night: "signal", day: "lyceum", use: "Focus ring" }
  ].freeze

  # Section 10: the text pairs, with what the contract allows.
  TEXT_PAIRS = [
    %w[bone ink All], %w[smoke ink All], %w[lavender ink All], %w[signal ink All], %w[ember ink All],
    %w[ink bone All], %w[stone bone All], %w[lyceum bone All], %w[bone lyceum All],
    %w[ink signal All], %w[ink heat All], %w[ink ember All], %w[ink lavender All],
    ["lyceum", "ink", "Never as text"], ["signal", "bone", "text-h2 or larger only"]
  ].freeze

  GRADIENTS = [
    { name: "bg-spectrum", classes: "bg-spectrum h-24", use: "Bars, spectrum button, numerals. 90°: lyceum → lavender → signal → ember → heat" },
    { name: "bg-spectrum-rise", classes: "bg-spectrum-rise h-80", use: "Cover, closing, the band where heat rises. 180°, sampled from the cover" }
  ].freeze

  TYPE_SCALE = [
    { token: "text-mega", classes: "font-display text-mega", sample: "04", spec: "clamp(5rem, 16vw, 15rem) · 0.9 · −0.04em · display 600" },
    { token: "text-display", classes: "font-display text-display", sample: "Where experience becomes understanding.", spec: "clamp(3rem, 8vw, 7.5rem) · 0.92 · −0.04em · display 600" },
    { token: "text-h1", classes: "font-display text-h1", sample: "Our method, logged.", spec: "clamp(2.25rem, 5vw, 4.5rem) · 0.95 · −0.04em · display 600" },
    { token: "text-h2", classes: "font-display text-h2 uppercase", sample: "WE UNDERSTAND BRANDS, THEN BUILD THEM WORLDS.", spec: "clamp(1.75rem, 3.2vw, 2.75rem) · 1.0 · −0.03em · display 700, capitals" },
    { token: "text-h3", classes: "font-display text-h3", sample: "Layla Haddad", spec: "clamp(1.25rem, 2vw, 1.75rem) · 1.1 · −0.02em · display 600" },
    { token: "text-h4", classes: "text-h4 uppercase", sample: "BEFORE · DURING · AFTER", spec: "1.125rem · 1.3 · 0 · body 700" },
    { token: "text-lead", classes: "text-lead max-w-measure", sample: "We build worlds for brands, then study how people move through them. Every project makes the next one smarter.", spec: "clamp(1.125rem, 1.6vw, 1.375rem) · 1.45 · body 400" },
    { token: "text-body", classes: "text-body max-w-measure", sample: "A full-service experiential agency, launching from Dubai. For brands across the Middle East, we build the whole world, end to end. For fellow agencies, we are the house behind yours.", spec: "1rem · 1.55 · body 400" },
    { token: "text-small", classes: "text-small max-w-measure", sample: "Guests see what we measure at the door. We count crowds and never identify people.", spec: "0.875rem · 1.5 · body 400" },
    { token: "text-readout", classes: "text-readout uppercase", sample: "FIELD READ · OBS. 0417", spec: "0.75rem · 1.3 · 0.04em · body 500, capitals" },
    { token: "text-micro", classes: "text-micro uppercase", sample: "SAMPLE NUMBERS", spec: "0.6875rem · 1.4 · 0.04em · body 500" },
    { token: "tracking-wide-spaced", classes: "text-readout uppercase tracking-wide-spaced", sample: "RESULTS", spec: "0.3em · only for the spaced section word" }
  ].freeze

  SPACING = [
    ["1", "4px", "w-1"], ["2", "8px", "w-2"], ["3", "12px", "w-3"], ["4", "16px", "w-4"], ["6", "24px", "w-6"],
    ["8", "32px", "w-8"], ["12", "48px", "w-12"], ["16", "64px", "w-16"], ["24", "96px", "w-24"], ["32", "128px", "w-32"],
    ["gutter", "clamp(20px, 4.5vw, 64px)", "w-gutter"], ["section", "clamp(64px, 10vw, 160px)", "w-section"]
  ].freeze

  FAMILIES = {
    "heat" => "Heat · thermal readings: heroes, chapter dividers, Telos",
    "marble" => "Marble · sculpture in black and white: “Then”, About",
    "field" => "Field · real events: cases and services",
    "ground" => "Grounds · the spectrum and dark grounds: cover, closing"
  }.freeze

  def brand_hex(token) = BRAND_COLORS.find { |color| color[:token] == token }.fetch(:hex)

  # WCAG 2 contrast ratio between two brand colours.
  def contrast(foreground, background)
    light, dark = [luminance(brand_hex(foreground)), luminance(brand_hex(background))].sort.reverse
    ((light + 0.05) / (dark + 0.05)).round(1)
  end

  private

  def luminance(hex)
    hex.delete("#").scan(/../).map { |pair| pair.to_i(16) / 255.0 }
      .map { |channel| channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055)**2.4 }
      .zip([0.2126, 0.7152, 0.0722]).sum { |channel, weight| channel * weight }
  end
end
