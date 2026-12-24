// The downloads (.vmax and GIFs) are GitHub release assets; the site only hosts the light previews.
// Each file is linked to the release that holds its newest copy (`release` in src/data/manifest.json),
// so a release only needs the files that changed. PUBLIC_DOWNLOAD_BASE overrides the base if they move.
const DEFAULT_BASE = 'https://github.com/Sandiverse/pc-screen-themes/releases/download';
export const DOWNLOAD_BASE: string = (import.meta.env.PUBLIC_DOWNLOAD_BASE || DEFAULT_BASE).replace(/\/+$/, '');

export function downloadUrl(file: string, release?: string): string | null {
  return DOWNLOAD_BASE && release ? `${DOWNLOAD_BASE}/${release}/${encodeURIComponent(file)}` : null;
}

// Where each screen's own app comes from (linked from the install steps).
export const XYZ_SOFTWARE_URL = 'https://xyzpcgear.com/product/xyz-viewpro-msd901/';   // "Software" section
export const NZXT_CAM_URL = 'https://nzxt.com/software/cam';

export function formatSize(bytes: number): string {
  return `${(bytes / 1048576).toFixed(1)} MB`;
}
