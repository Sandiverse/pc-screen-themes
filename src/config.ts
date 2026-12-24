// Where the downloads (.vmax and GIFs) live. The site only hosts the light previews.
// Set PUBLIC_DOWNLOAD_BASE when building, e.g. in .env or the host's settings:
//   GitHub Releases: https://github.com/<user>/<repo>/releases/download/v1
//   Cloudflare R2:   https://<bucket-domain>
// Empty = the download buttons say "coming soon". `npm run assets -- --stage` gathers the files in release/.
export const DOWNLOAD_BASE: string = (import.meta.env.PUBLIC_DOWNLOAD_BASE ?? '').replace(/\/+$/, '');

export function downloadUrl(file: string): string | null {
  return DOWNLOAD_BASE ? `${DOWNLOAD_BASE}/${encodeURIComponent(file)}` : null;
}

// Where each screen's own app comes from (linked from the install steps).
export const XYZ_SOFTWARE_URL = 'https://xyzpcgear.com/product/xyz-viewpro-msd901/';   // "Software" section
export const NZXT_CAM_URL = 'https://nzxt.com/software/cam';

export function formatSize(bytes: number): string {
  return `${(bytes / 1048576).toFixed(1)} MB`;
}
