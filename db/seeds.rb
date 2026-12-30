# Admin login. A demo address: it only signs in, there is no mailbox. In production the password comes from ADMIN_PASSWORD; there is no default.
email = ENV["ADMIN_EMAIL"].presence || "admin@aristotlehouse.ae"
password = ENV["ADMIN_PASSWORD"].presence || ("password" unless Rails.env.production?)

admin = User.find_by(email: email)
# The first address was a placeholder: the same account moves to the real domain. In
# production its password changes too, because the old seed wrote a known one.
if admin.nil? && (admin = User.find_by(email: "admin@aristotle-house.com"))
  abort "Set ADMIN_PASSWORD to move the admin user to #{email}." unless password
  admin.password = password if Rails.env.production?
  admin.update!(email: email)
  puts "Admin moved to #{email}"
end
unless admin
  abort "Set ADMIN_PASSWORD to create the admin user." unless password
  admin = User.create!(email: email, name: "Aristotle House", username: "aristotle", role: "admin", password: password)
  puts "Admin created: #{email}"
end

# Fixed pages. Without text, house and contact show their designed layout.
[
  ["house", "House", "Before he was a statue, he was an observer."],
  ["contact", "Contact", "Tell us what you want people to feel."],
  ["privacy", "Privacy notice", "How Aristotle House handles personal data."],
  ["cookies", "Cookie policy", "How Aristotle House uses cookies."],
  ["terms", "Terms and conditions", "Terms of use for this website."]
].each do |slug, title, description|
  Page.create_with(title: title, description: description, category: "static", publication_state: "published", published_at: Time.current).find_or_create_by!(slug: slug)
end

# The base case: a draft that shows what each part of a project is for. Duplicate its
# structure, then archive it.
library = lambda do |file, title, alt, folder: Rails.public_path.join("brand/img")|
  Image.find_by(title: title) || File.open(folder.join(file)) do |tempfile|
    Media::UploadImage.call(upload: ActionDispatch::Http::UploadedFile.new(tempfile: tempfile, filename: file), title: title, alt: alt)
  end
end

unless Page.exists?(slug: "sample-project")
  cover = library.call("isotherm.webp", "Sample cover", "Placeholder: a heat reading of the bust")
  detail = library.call("head-profile.webp", "Sample detail", "Placeholder: the bust in profile")

  Content::CreateDraft.call(author: admin, attributes: {
    title: "Sample project",
    description: "Placeholder. One sentence that says what was built, for whom, and what people did in it.",
    cover_image_id: cover.id,
    facts: { client: "Client name", location: "City, country", year: "Year", scope: "What the House did" },
    tag_list: "Sample",
    content: <<~HTML
      <h2>The question</h2>
      <p>Placeholder. What the brand wanted people to feel, and what nobody knew yet about how they would behave.</p>
      <p>Two short paragraphs are enough. Say where the project started and what made it difficult.</p>
      <img data-image-id="#{detail.id}" alt="">
      <h2>What we built</h2>
      <p>Placeholder. Describe the space, the sequence and the moments that mattered, in the order a visitor met them.</p>
      <ul><li><p>A first decision and the reason behind it.</p></li><li><p>A material, a sound or a light people noticed.</p></li><li><p>What stayed after the event.</p></li></ul>
      <blockquote><p>Placeholder for one line worth remembering.</p></blockquote>
      <h2>What we learned</h2>
      <p>Placeholder. Where people stopped, what they reached for and what they remembered. Use figures only when they were measured.</p>
    HTML
  })
end

# The people of the House: positioning content until the real profiles and busts arrive.
if Artist.none?
  credits = {
    "Layla Haddad" => { "the-room-that-listened-back" => "Strategy", "projection-hall" => "Strategy" },
    "Omar Saeed" => { "the-room-that-listened-back" => "Reading of the room", "heat-of-the-floor" => "Heatmaps" },
    "Sara Al Mansoori" => { "the-room-that-listened-back" => "Production", "one-night-1284-guests" => "Production" },
    "Daniel Ortiz" => { "one-night-1284-guests" => "Art direction", "heat-of-the-floor" => "Art direction" }
  }
  SiteContent.team.each_with_index do |member, index|
    artist = Artist.create!(name: member.name, role: member.role, position: index + 1, published: true, sample: true)
    credits.fetch(member.name, {}).each { |slug, contribution| artist.contributions.create!(project_slug: slug, contribution: contribution) }
  end
end

# Daniel Zacatenco: a real profile, with its own account. The bust is pending; the role is
# to be confirmed. The account is an administrator, so he sees the site before launch.
daniel = Artist.create_with(name: "Daniel Zacatenco", role: "Art Direction and Photography", social_url: "https://www.behance.net/dzacatenco", published: true, sample: false).find_or_create_by!(slug: "daniel-zacatenco")
daniel.contributions.create_with(contribution: "Photography").find_or_create_by!(project_slug: "run-the-streets")

account = User.find_by(email: "daniel@aristotlehouse.ae")
daniel_password = ENV["DANIEL_PASSWORD"].presence || ("password" unless Rails.env.production?)
if account.nil? && daniel_password
  account = User.create!(email: "daniel@aristotlehouse.ae", name: "Daniel Zacatenco", username: "daniel", role: "admin", password: daniel_password)
  puts "Account created: #{account.email}"
end
puts "Set DANIEL_PASSWORD to create daniel@aristotlehouse.ae." unless account
daniel.update!(user: account) if account && daniel.user.nil?

# PUMA as a draft in the editor (/projects), so only administrators see it until someone
# publishes it. Same facts and photographs as /work/run-the-streets.
unless Page.exists?(slug: "run-the-streets")
  puma = SiteContent.project("run-the-streets")
  photos = [puma.hero_image, *puma.gallery].map do |name|
    library.call("#{name}.webp", name.tr("-", " ").capitalize, SiteContent.image(name).alt, folder: Rails.root.join("app/assets/images/ah"))
  end
  figure = ->(photo) { %(<img data-image-id="#{photo.id}" alt="">) }
  notes = puma.notes.map { |note| "<blockquote><p>#{"[Draft, for Daniel to approve] " if note[:draft]}#{ERB::Util.h(note.body)}</p></blockquote>" }
  credits = puma.credits.map { |credit| "<li><p>#{ERB::Util.h("#{credit.label}: #{credit.value}")}</p></li>" }

  Content::CreateDraft.call(author: admin, attributes: {
    title: "Run the Streets",
    description: puma.summary,
    cover_image_id: photos.first.id,
    facts: { client: puma.client, location: "Middle East", year: puma.year.to_s, scope: "Photography by Daniel Zacatenco" },
    tag_list: "Lookbook",
    content: ["<h2>In their own words</h2>", *notes, "<h2>The lookbook</h2>", *photos.drop(1).map(&figure), "<h2>Credits</h2>", "<ul>#{credits.join}</ul>"].join
  })
  puts "Draft created: run-the-streets"
end
