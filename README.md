# PC Screen Themes: gallery

Live at **https://themes.sandiverse.dev** (Vercel). Static site (Astro) that showcases animated themes for PC monitoring screens and links to their downloads:

- **NZXT Kraken Elite 360**: 640×640 round pump LCD, looping GIFs loaded in NZXT CAM.
- **XYZ VIEW PRO MSD901**: 1920×462 strip, `.vmax` themes for XYZ Nexus Software.

English and Spanish (`/en/`, `/es/`; the root picks one from the browser language).

## Commands

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/
```

Node 22.23 or newer (Astro 7).

## Downloads and versions

The site only hosts light previews (`public/previews/`) and the live player (`public/live/`). The downloads (GIFs and `.vmax`) are assets of
this repo's [GitHub releases](https://github.com/Sandiverse/pc-screen-themes/releases), and each button links to
`releases/download/<release>/<file>`, where `<release>` is the release that holds that file's newest copy
(recorded in `src/data/manifest.json` together with the file's SHA-256).

- `v1.0.0` holds the first 41 files; `v1.1.0` adds 30 Kraken GIFs for CAM's Single and Triple layouts; `v1.13.0`
  adds the Kraken designs in 13 new colours (830 GIFs); `v1.14.0` adds full-screen versions of 8 designs made for
  CAM's numbers (152 GIFs); `v1.14.1` replaces Dual Core's 57 Dual / Single / Triple GIFs with seamless loops.
- A later release only holds what changed. If one theme is updated, `v1.1.0` contains just that file, its button
  points to `v1.1.0`, and the others keep pointing to `v1.0.0`. Older copies stay downloadable in their releases.
- Version numbers: minor (`v1.1.0`) for new or reworked themes, patch (`v1.0.1`) for fixes.
- File names never change: XYZ Nexus Software uses the `.vmax` file name as the theme name. Two versions of a theme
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
- Kraken: the previews play live. `public/live/` is a copy of the renderer's engines plus `play.html`, which
  plays one design in any colour and CAM layout, exactly as the GIF is recorded; the page embeds it and switches
  colour or layout with `postMessage`. Each GIF also gets a 480×480 AVIF poster (4:4:4, so thin purple text stays
  sharp), and each design's featured file a JPEG for social previews. Files are named
  `<design>-<colour>[-<layout>].gif`; designs made for CAM's numbers get a `layout` axis (plain names are `dual`).
  The colours and their swatches come from the renderer's `palette.js`.
- XYZ: the theme's background video with its sample values composited on top (the values layer comes from
  the theme's own generator), at 1280×308, plus a poster.

## Structure

The site is data-driven, so new screens, designs and kinds of variants are additions, not rewrites.

| File | What it holds |
| --- | --- |
| `src/data/devices.ts` | The screens: name, preview shape (`round` / `strip`), intro text, optional groups, download label, specs |
| `src/data/axes.ts` | Variant axes: `colour` and `layout` (NZXT CAM's Dual / Single / Triple, plus Full screen for the designs that have it), with labels, swatches and icons |
| `src/data/catalog.ts` | The designs (names and descriptions in English and Spanish) and their per-design axis labels, joined with the manifest |
| `src/data/featured.json` | The variant each design's card and page open on (also used for its social-preview image); `krakenFull` picks the colour of the full-screen cards that CAM designs with a full layout also get |
| `src/data/manifest.json` | Generated: every file with its `device`, `design`, `axes`, size, SHA-256, `release` and previews, plus CAM's overlay geometry and the Kraken palette |
| `public/live/` | Generated: the Kraken live player and engines (`play.html`, `neon.js`, `jarvis.js`, …) |
| `src/i18n.ts` | Interface text in English and Spanish |
| `src/pages/[lang]/[device]/[id].astro` | One page per design for every screen; one selector per axis with more than one value |

- **New design on an existing screen:** render its files, add it to `catalog.ts`, run `npm run assets -- --release vX.Y.Z --stage`.
- **New kind of variant** (say, a size): give the files that axis in their `axes` (from the screen's adapter in `build_assets.py`) and add the axis to `axes.ts`. The selector appears by itself.
- **New CAM layout:** add it to the renderer's `cam-layouts.js` and lay the designs out for it. The geometry reaches the site through the manifest; add its label and icon to `axes.ts` and `LayoutIcon.astro`.
- **New screen:** an adapter in `build_assets.py` (a function returning its files), an entry in `devices.ts`, its install steps in `src/components/install/`, and its designs in `catalog.ts`.

## Deploy

Any static host works. On Vercel or Netlify: build command `npm run build`, output directory `dist`, and set
`SITE_URL` to the final address (used for canonical links).
