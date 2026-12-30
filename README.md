# Aristotle House

Website and CMS for Aristotle House, an experiential agency in Dubai. Built on DomGl on Rails.

## Run it

Requires Ruby 3.2+, Node 22.12+, Bundler 2.7.1, PostgreSQL, ImageMagick and FFmpeg.

    bundle install
    npm ci
    bin/rails db:create db:schema:load db:seed
    bin/dev

The seed creates the admin `admin@aristotlehouse.ae` and `daniel@aristotlehouse.ae`,
the account of Daniel Zacatenco's profile. Both are administrators and sign in at `/login`.
The password is `password`
(in `db/seeds.rb`, to be changed before launch). While `demo` is true in
`config/initializers/site.rb`, everything can be seen without signing in; saving,
uploading and deleting still need it. Every setting is listed in
[.env.example](.env.example).

## Coming soon

For now `/` (and `/coming-soon`) is always the holding screen, launched or not: the bust,
the name in glass over the rising colours, and the foot with the place, the hour and the
weather of Dubai. `/?gui` opens a panel that moves the hour,
the weather, the glass of the name and the colours. It comes in on the rising gradient
(`components/_rising_ground`) in the colours of the hour, and the pointer leaves a stroke
of the spectrum. Until launch the rest of the site sends visitors there; signed-in admins
browse it, starting at `/welcome` (new site) or `/home` (old CMS). Set `coming_soon: false`
to open it.

The scene is in `app/javascript/scene`: the bust read for heat (`bust.*.glsl`), the room
(`field.frag.glsl`) and the glass word (`glass.js`, `variable_glyph.js`), an extrusion of the name, at a fixed weight, that follows the real `h1` of the
page. Without WebGL, the poster in `public/brand` and the text remain.

## Climate

`Climate` (`app/models/climate.rb`) keeps one MET Norway forecast on disk for all
visitors and renews it when it expires, at most every 15 minutes. If the service fails,
the last forecast stays for up to 24 hours. The clock in Dubai sets the ground: bone
from 06:00 to 18:00, ink from 18:00 to 06:00, with a band of heat around both hours. The
sun's angle is still calculated locally and reported. Preview any hour with `/?at=17:30`.

## Content

Projects (`/projects`) and fixed pages are edited on the page itself, with drafts, preview
and publishing. `/admin` keeps the overview and the media library. See [docs/cms.md](docs/cms.md).

`/technology` explains the environmental inputs, shader colour, 3D model and stack,
and outlines possible project applications. Its day/night snapshots reuse `Climate`;
the page follows the same pre-launch access rules as the rest of the site.

## Design

[DESIGN.md](DESIGN.md) is the design contract. Source material is in `design/toolkit`.

Favicons follow the browser colour scheme using the two gaze masters. Run
`npm run brand:icons` after changing those masters to rebuild the SVG, ICO and app
icons (requires ImageMagick). The social preview source is `design/share.html`;
capture it at 1280 × 640 after `document.fonts.ready` and export it as
`public/brand/share.jpg`.

## New site (contract v1.0)

The site of [docs/ARISTOTLE_HOUSE_CONTRACT.md](docs/ARISTOTLE_HOUSE_CONTRACT.md) is built
alongside the current one and reviewed under `/playground`. Anyone with the link can see
it, it is never indexed, and it ignores the holding screen.

| Path | What |
| --- | --- |
| `/playground` | The design system: colours, gradients, type, grid, every component, images, views |
| `/playground/home`, `/playground/services`, `/playground/about`, `/playground/contact` | The pages of section 9 |
| `/playground/work`, `/playground/work/:slug` | Work and the cases |

- Styles: one Tailwind entry, `app/assets/tailwind/site.css` (tokens only, no `@apply`), built to `builds/site.css`.
- Components: ERB partials with strict locals in `app/views/components`; variants as literal class maps in `ComponentsHelper`.
- Sections in `app/views/sections`; views in `app/views/site` only order them.
- Content: YAML in `config/content`, read by `SiteContent`. Positioning content is marked `sample: true`.
- Images: `app/assets/images/ah`; sizes and alt text in `config/content/images.yml`.
- JavaScript: `app/javascript/entrypoints/site.js` with the Stimulus controllers of section 8.

At launch, change the `playground` scope in `config/routes.rb`: views only use the route names.

## Entrance, The House and artists

[docs/exploration.md](docs/exploration.md), section 17, has the current structure and decisions.

- `scene/bust_stage.js` draws one or several busts in the rising heat; `bust_controller.js` puts them on a page and `bust_data` (ComponentsHelper) on an element.
- `/house` is a list of scenes in `app/views/scenes`; `scene_controller.js` tells each one how far the reader is.
- People are `Artist` records, edited at `/admin/artists`. Their GLB files stay in private storage and are served by `BustsController` only once published. `db:seed` adds four sample people when there are none.

## Test

    bin/rails test

## Credits

Code and design by [JuanFuent.es](https://juanfuent.es)
