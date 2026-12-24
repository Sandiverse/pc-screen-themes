# PC Screen Themes: gallery

Static site (Astro) that showcases animated themes for two PC monitoring screens and links to their downloads:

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

The site only hosts light previews (`public/previews/`, ~18 MB). The downloads (GIFs and `.vmax`) are assets of
this repo's [GitHub releases](https://github.com/Sandiverse/pc-screen-themes/releases), and each button links to
`releases/download/<release>/<file>`, where `<release>` is the release that holds that file's newest copy
(recorded in `src/data/manifest.json` together with the file's SHA-256).

- `v1.0.0` holds all 41 files.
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

- Kraken: a 480×480 mp4 and a webp poster per GIF.
- XYZ: the theme's background video with its sample values composited on top (the values layer comes from
  the theme's own generator), at 1280×308, plus a poster.

Names and descriptions live in `src/data/catalog.ts`; interface text in `src/i18n.ts`.

## Deploy

Any static host works. On Vercel or Netlify: build command `npm run build`, output directory `dist`, and set
`SITE_URL` to the final address (used for canonical links).
