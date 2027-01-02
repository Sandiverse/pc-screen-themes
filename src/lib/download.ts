// Server only: /download/<file> → the current copy; /download/v2/<file> → that version of it. It only redirects:
// the file goes straight from GitHub to the visitor, so it doesn't use the site's bandwidth. (Don't turn it into a
// Vercel rewrite: that would send every GIF through Vercel.) The CDN keeps each answer until the next deployment.
//
// One route file per file extension (src/pages/download/): the site's addresses end in a slash, and only a route
// that names its extension is served without one. Vercel removes that slash from anything that looks like a file.
import type { APIRoute } from 'astro';
import { githubUrl } from '../config';
import { assetName } from '../data/versions';
import { FILES } from './api';

export const redirectTo = (extension: string): APIRoute => async ({ params }) => {
  const file = `${params.name}.${extension}`;
  const versions = FILES.get(file)?.versions ?? [];
  const n = params.version === undefined ? versions.length : Number(params.version);
  const release = versions[n - 1];
  if (!release) return new Response('There is no such theme or version.', { status: 404, headers: { 'cache-control': 'no-store' } });
  if (import.meta.env.DEV) {   // on this PC, a release that isn't published yet is served from release/
    const { readFile } = await import('node:fs/promises'), data = await readFile(`release/${assetName(file, n, versions.length)}`).catch(() => null);
    if (data) return new Response(new Uint8Array(data), { headers: { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename="${file}"` } });
  }
  return new Response(null, {
    status: 302,
    headers: { location: githubUrl(assetName(file, n, versions.length), release), 'cache-control': 'public, max-age=0, s-maxage=86400', 'x-robots-tag': 'noindex' },
  });
};
