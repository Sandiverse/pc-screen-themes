# PC Screen Themes: gallery

Live at **https://themes.sandiverse.dev** (Vercel). An Astro site, prerendered except for the API and download routes, that showcases animated themes for PC monitoring screens and links to their downloads:

- **AIO coolers with a screen**: looping GIFs for the pump's LCD, round (640×640, made for the NZXT Kraken Elite 360) or
  square (480×480 and 240×240, for other Krakens, Lian Li and Thermaltake). The visitor picks a screen and every preview takes its shape.
- **XYZ VIEW PRO MSD901**: 1920×462 strip, `.vmax` themes for XYZ Nexus Software.

English and Spanish (`/en/`, `/es/`; the root opens the one last picked with the switch, else the first of the browser's languages the site has).

## Commands

```sh
npm install
npm run dev        # http://localhost:4321, API routes included
npm run build      # what Vercel serves, in .vercel/output/
```

Node 22.23 or newer (Astro 7). Copy `.env.example` to `.env` for the votes and counts; without it the site works and hides them.
`astro preview` doesn't work with the Vercel adapter: use `npm run dev`.

## Make your dragon

`/create/` (`src/components/DragonMaker.astro`) lets a visitor choose every part of the dragon, for round coolers or the XYZ strip, and makes the
file in their own browser: nothing is uploaded and no server takes part. How long it takes depends on their graphics card, which the page measures first.

- `public/live/dragon/` is the dragon itself, minified; `npm run assets` writes it from the workspace (`scripts/dragon.mjs`), so don't edit it here.
  `view.html` draws the preview and `make.html` makes the file, each in its own frame.
- `src/data/dragon.json` has the choices and the twelve fixed combinations, whose files are in the releases (design `celestial` in the manifest).
- A dragon is a short code in the address (`#strip.negro-cobre-lava-…`, `src/lib/dragon.ts`). *My dragons* keeps those codes in the visitor's browser.

## Downloads and versions

The site only hosts light previews (`public/previews/`) and the live player (`public/live/`). The downloads (GIFs and `.vmax`) are assets of
this repo's [GitHub releases](https://github.com/Sandiverse/pc-screen-themes/releases). The buttons link to the site's
own `/download/<file>`, which redirects to `releases/download/<release>/<file>`, where `<release>` is the release that
holds that file's newest copy (recorded in `src/data/manifest.json` together with the file's SHA-256).
`/download/v1/<file>` is that file's first version. It's only a redirect (`src/lib/download.ts`): the file goes straight
from GitHub to the visitor and doesn't use Vercel's bandwidth.

- `v1.0.0` holds the first 41 files; `v1.1.0` adds 30 Kraken GIFs for CAM's Single and Triple layouts; `v1.13.0`
  adds the Kraken designs in 13 new colours (830 GIFs); `v1.14.0` adds full-screen versions of 8 designs made for
  CAM's numbers (152 GIFs); `v1.14.1` replaces Dual Core's 57 Dual / Single / Triple GIFs with seamless loops;
  `v1.15.0` adds square versions of the 13 full-screen designs, in two sizes (494 GIFs). `v1.16.0` adds 21 full-colour
  designs for round screens, each full screen and for CAM's three modes (84 GIFs). `v1.17.0` adds cats and dogs, in eight
  breeds each (64 GIFs); neither they nor the single cat of `v1.16.0` are listed any more. `v1.18.0` adds a dragon in
  five colours and the Grand Tourbillon in silver, and replaces the gold one with a slower version (28 GIFs of 20 s at 20 fps). `v1.18.1`
  fixes the dragon's five full-screen GIFs. `v1.19.0` adds more gems: five for the black dragon and four for each
  tourbillon (52 GIFs). `v1.20.0` brings the same gems to the other four dragons (80 GIFs). `v1.20.1` brings the
  dragons' original gems up to date with the others in Dual, Single and Triple (15 GIFs). `v1.21.0` adds the twelve
  ready-made combinations of the dragon maker: 12 `.vmax` themes and 48 GIFs.
- A later release only holds what changed. If one theme is updated, `v1.1.0` contains just that file, its button
  points to `v1.1.0`, and the others keep pointing to `v1.0.0`. Older copies stay downloadable in their releases.
- Version numbers: minor (`v1.1.0`) for new or reworked themes, patch (`v1.0.1`) for fixes.
- The names in the manifest don't change between versions. On GitHub, and so when downloaded, a GIF with more than one
  version carries its number (`dividida-rojo-v1.gif`, `dividida-rojo-v2.gif`): `--stage` names the new copy, and
  publishing numbers the first one (`scripts/version_names.mjs`).
- A `.vmax` never gets a number: XYZ Nexus Software uses the file name as the theme name. Two versions of a theme
  that should coexist are two themes with different names.

Publishing a new release:

```sh
npm run assets -- --release v1.1.0 --stage      # previews + manifest; release/ = only the new or changed files
# write release-notes/v1.1.0.md
scripts/publish_release.sh v1.1.0               # draft release with release/*
scripts/publish_release.sh v1.1.0 publish       # publish once the draft matches release/
git add -A && git commit -m "v1.1.0" && git push   # the site redeploys with the new links
```

`PUBLIC_DOWNLOAD_BASE` overrides the default base (`https://github.com/Sandiverse/pc-screen-themes/releases/download`)
if the files ever move elsewhere.

### Versions of a theme

When a theme changes, its file keeps its name and the previous copy stays in its old release. The manifest lists those
copies in the entry's `history`, and the download button offers them in a menu, `V2 ▾`, that only appears on
variants with older versions (version 1 is the first one).
`src/data/releases.json` holds each release's date, which `npm run assets` adds, and two things written by hand for a
release that replaces files:

- `"note": { "en": "…", "es": "…" }`: what changed, shown next to that version.
- `"repack": true`: the themes are the same and only the packaging changed, so the copies it replaced aren't offered.

## Votes and downloads

Each variant has a like and a dislike button and a download count. As on YouTube, the dislike count is never shown or
sent to the browser. The data lives in Supabase (Postgres):

- `variants` gives each design + colour + layout (or orientation) its own **id**, and votes and downloads point at it. A
  variant is added by itself with its first vote or download, with the data the API takes from the manifest (a square
  version's `layout` there is `square` or `mini`); files that
  aren't in the manifest are refused. If a file is ever renamed, update its `file` in `variants` so it keeps its votes.
- Votes belong to the variant (design + colour + layout or orientation) and carry over to its next versions. Every vote
  and download also stores the version (`release`) it was for.
- A home-page card shows the likes of all its design's variants together; the design's page shows the chosen variant, with the total below.
  Both count this browser's own votes and downloads right away, without waiting for the CDN's copy to renew.
- One vote per browser and file, up to 5 voters per network and file, and 100 new votes per network and hour. One
  download per network, version and day. Networks are stored as a keyed one-way hash, never as an address.

| Where | What |
| --- | --- |
| `supabase/migrations/` | The tables, limits and permissions, as SQL |
| `src/pages/api/` | `stats/` (at most two minutes old, from the CDN; also sets what "popular" weighs), `vote/`, `download/` |
| `src/lib/` | `db.ts` and `api.ts` for the server, `stats.ts` for the browser, `database.types.ts` generated |
| `src/components/` | `Votes.astro`, `Versions.astro`, `Filters.astro` (the order on the home page), `CardStats.astro` |
| `vercel.json` | Calls `stats/` every 4 hours, because Supabase pauses free projects that get almost no queries for a week |

Setup: create a Supabase project, fill in `.env`, run `npm run db push`, and add `SUPABASE_URL` and
`SUPABASE_SECRET_KEY` to Vercel's environment variables. In the dashboard's Table Editor, `ranking` shows likes, dislikes and downloads per variant, and
`ranking_by_design`, `ranking_by_colour` and `ranking_by_version` add them up that way. Deleting rows from `votes` or `downloads` there corrects the totals.

### Changing the database

Every change is a SQL file in `supabase/migrations/`, applied with the Supabase CLI. The database records which ones ran,
so each runs once. Don't change tables in the dashboard or edit a migration that already ran: write a new one.

```sh
npm run db new add_comments   # creates supabase/migrations/<date>_add_comments.sql: write the change there
npm run db status             # what the database has and what is pending
npm run db push               # runs the pending ones (-- --dry-run only lists them)
npm run db types              # updates src/lib/database.types.ts
```

`scripts/db.mjs` connects with `DATABASE_URL` from `.env` and refuses unencrypted connections to a remote database.

## Previews and manifest

`public/previews/` and `src/data/manifest.json` are generated from the theme renders by
`scripts/build_assets.py` (Python 3.12 with Pillow and numpy, plus ffmpeg). It needs the source workspace,
so in a copy of the site without it, treat them as committed files.

```sh
npm run assets -- --release vX.Y.Z          # previews + manifest (new or changed files go to vX.Y.Z)
npm run assets -- --retag                   # manifest hashes/releases only, no previews
npm run assets -- --stage-only --release vX.Y.Z   # copy that release's files into release/ (gitignored)
```

- Previews are only rebuilt when missing or older than their sources.
- Full-colour Kraken designs (`<design>[-<layout>].gif`, `original` on the `colour` axis) are too heavy to draw live on a
  phone, so `public/live/play-video.html` plays a short recording from `public/previews/kraken/video/` and answers the same
  messages as `play.html`. In `catalog.ts` they are the `s(…)` entries (`scene: true`). The dragon and the tourbillon come in
  several colours (`hues(…)` entries; their scene files say `axis: 'colour'`). A finish whose name isn't one of the
  filter's colours says which one finds it (`jade` → `verde`, `oro` → `dorado`), or the home page's filter hides it. A `breed` axis
  (a button with a picture for each; the database keeps it in `colour`) is there for animals, though none is listed now.
- Cards hold only a place for their player (`span.live`), made when it is first wanted: dozens of empty frames kept the
  browser loading for seconds. `vercel.json` lets browsers keep the previews for a day.
- Kraken: the previews play live. `public/live/` is a copy of the renderer's engines plus `play.html`, which
  plays one design in any colour, CAM layout and screen, exactly as the GIF is recorded; the page embeds it and switches
  them with `postMessage`. Each GIF also gets an AVIF poster, 480×480 or 240×240 (4:4:4, so thin purple text stays
  sharp), and each design's featured file a JPEG for social previews. Files are named
  `<design>-<colour>[-<layout>].gif`; designs made for CAM's numbers get a `layout` axis (plain names are `dual`).
  `<design>-<colour>-square.gif` and `-mini.gif` are for square screens, always full screen, and give the design a `screen` axis.
  The colours and their swatches come from the renderer's `palette.js`.
  The renderer has four pairs of designs, such as `jarvis` (full screen) and `jarvis-temp` (for CAM's numbers). Here each
  pair is one design whose `full` layout is the first; files, posters and the player keep the renderer's names, and the
  old `/kraken/jarvis-temp/` addresses redirect (`astro.config.mjs`).
- XYZ: the theme's background video with its sample values composited on top (the values layer comes from
  the theme's own generator), at 1280×308, plus a poster.

## Structure

The site is data-driven, so new screens, designs and kinds of variants are additions, not rewrites.

| File | What it holds |
| --- | --- |
| `src/data/devices.ts` | The two kinds of theme, AIO coolers (`kraken`) and the XYZ strip: page title, preview shape (`lcd` / `strip`), download label, specs |
| `src/data/screens.ts` | The four screens a visitor can choose (`round`, `square`, `mini`, `xyz`) and which model has which. Check a cooler's shape on the maker's page or photos before adding it |
| `src/data/news.ts` | The *What's new* page: one entry per thing worth telling. File counts and pictures come from the manifest, and the build fails if a picture isn't in the releases its entry names |
| `src/data/axes.ts` | Variant axes: `screen`, `colour` and `layout` (NZXT CAM's Dual / Single / Triple, plus Full screen for the designs that have it), with labels and swatches |
| `src/data/catalog.ts` | The designs (names and descriptions in English and Spanish) and their per-design axis labels, joined with the manifest |
| `src/data/featured.json` | The colour each design's card and page open on (also used for its social-preview image); `krakenFull` picks the colour of the full-screen cards that CAM designs with a full layout also get |
| `src/data/releases.json` | Each release's date and, if it replaced files, what changed |
| `src/data/manifest.json` | Generated: every file with its `device`, `design`, `axes`, size, SHA-256, `release`, earlier copies (`history`) and previews, plus CAM's overlay geometry and the Kraken palette |
| `public/live/` | Generated: the Kraken live player and engines (`play.html`, `neon.js`, `jarvis.js`, …) |
| `src/i18n.ts` | Interface text in English and Spanish |
| `src/pages/[lang]/[device]/[id].astro` | One page per design for every screen; one selector per axis with more than one value |

- **New design on an existing screen:** render its files, add it to `catalog.ts`, run `npm run assets -- --release vX.Y.Z --stage`.
- **New kind of variant** (say, a size): give the files that axis in their `axes` (from the screen's adapter in `build_assets.py`) and add the axis to `axes.ts`. The selector appears by itself.
- **New CAM layout:** add it to the renderer's `cam-layouts.js` and lay the designs out for it. The geometry reaches the site through the manifest; add its label to `axes.ts` and its hint to `Picker.astro`.
- **New cooler:** a line in `MODELS` in `screens.ts`. A new LCD size or shape also needs an entry in the renderer's `SCREENS` and in `SCREENS` there.
- **New screen:** an adapter in `build_assets.py` (a function returning its files), an entry in `devices.ts`, its install steps in `src/components/install/`, and its designs in `catalog.ts`.

### The home page and the designs' pages

- **Home page:** one question, *Which screen do you have?*, and the designs for it. All the cards are in the page and
  `Filters.astro` shows the ones that go with the choice; `src/lib/cards.ts` dresses a card in a screen and a colour. The
  address says what is shown and can be shared: `#kraken-full`, `#kraken-temp`, `#kraken-square`, `#kraken-mini`, `#xyz`,
  `#xyz-vertical`. The screen is remembered in the browser; colour, order and kind of design, for the visit.
- **A design's page** (`Picker.astro`): the preview beside the choices and the download, which on phones stays at the bottom
  of the window. Elements with `data-for-screen`, `data-for-layout` or `data-for-full` show only with those choices.
- **How to install:** `install/KrakenSteps.astro` (one tab per app) and `install/XyzSteps.astro`, on every design's page and
  together on `/install/`. After downloading, the steps of the open tab appear next to the button.
- **Pages by model** (`[cooler].astro`, `src/data/coolers.ts`): one per family of coolers, for people who search for their own.
  Each says what is particular to it: models, screen, app and usual doubts, with facts checked on the makers' pages.
- *Tell us how it looks* and *Suggest a design* open GitHub issue forms (`.github/ISSUE_TEMPLATE/`). When someone confirms a
  screen, set its `tested` in `screens.ts`.

### Search engines

`/sitemap.xml` and `/robots.txt` are built from the data (`src/pages/`), so new designs and pages get in by themselves.
`src/lib/seo.ts` writes each design's description and the structured data, and `metaTitle` in `i18n.ts` is the home page's
title in search results. Pictures carry an `alt` with what they show; the first cards load at once and the live previews
wait for the page.

## Deploy

Vercel, with the Astro preset and the two Supabase variables. `SITE_URL` overrides the address used for canonical links.
Another host needs its own Astro adapter for the API routes.
