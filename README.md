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

## Downloads

The site only hosts light previews (`public/previews/`, ~18 MB). The downloads (~650 MB of GIFs and `.vmax`)
live elsewhere, and every button points to `PUBLIC_DOWNLOAD_BASE` + `/` + the file name:

```sh
# .env, or the hosting provider's environment variables
PUBLIC_DOWNLOAD_BASE=https://github.com/<user>/<repo>/releases/download/v1
```

Without it, the buttons say "Downloads coming soon". Keep the file names as they are: XYZ Nexus Software uses
the `.vmax` file name as the theme name.

## Previews and manifest

`public/previews/` and `src/data/manifest.json` are generated from the theme renders by
`scripts/build_assets.py` (Python 3.12 with Pillow and numpy, plus ffmpeg). It needs the source workspace,
so in a copy of the site without it, treat them as committed files.

```sh
npm run assets                 # previews + manifest
npm run assets -- --stage      # also copies every download into release/ (gitignored), ready to upload
```

- Kraken: a 480×480 mp4 and a webp poster per GIF.
- XYZ: the theme's background video with its sample values composited on top (the values layer comes from
  the theme's own generator), at 1280×308, plus a poster.

Names and descriptions live in `src/data/catalog.ts`; interface text in `src/i18n.ts`.

## Deploy

Any static host works. On Vercel or Netlify: build command `npm run build`, output directory `dist`, and set
`PUBLIC_DOWNLOAD_BASE` (and `SITE_URL`, the final address, for canonical links).
