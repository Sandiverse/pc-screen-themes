// The downloads (.vmax and GIFs) are GitHub release assets; the site only hosts the light previews.
// The page links to the site's own /download/ addresses, which redirect to the release that holds each copy
// (src/pages/download/), so links stay the same if the files ever move. PUBLIC_DOWNLOAD_BASE overrides the base.
const DEFAULT_BASE = 'https://github.com/Sandiverse/pc-screen-themes/releases/download';
const DOWNLOAD_BASE: string = (import.meta.env.PUBLIC_DOWNLOAD_BASE || DEFAULT_BASE).replace(/\/+$/, '');

/** Where a file really is. */
export const githubUrl = (file: string, release: string) => `${DOWNLOAD_BASE}/${release}/${encodeURIComponent(file)}`;

/** The address the page links to: the current copy, or one version of it (1 = the first). */
export const downloadUrl = (file: string, version?: number) => `/download/${version ? `v${version}/` : ''}${encodeURIComponent(file)}`;

// Where each screen's own app comes from (linked from the install steps).
export const XYZ_SOFTWARE_URL = 'https://xyzpcgear.com/product/xyz-viewpro-msd901/';   // "Software" section
export const NZXT_CAM_URL = 'https://nzxt.com/software/cam';

// The gallery's public repository: its code, and where people report how a theme looks or ask for one (issue forms in
// .github/ISSUE_TEMPLATE/)
export const REPO_URL = 'https://github.com/Sandiverse/pc-screen-themes';
export const TRIED_URL = `${REPO_URL}/issues/new?template=tested.yml`;
export const IDEA_URL = `${REPO_URL}/issues/new?template=idea.yml`;

export function formatSize(bytes: number, lang: string): string {
  return `${(bytes / 1048576).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
}
