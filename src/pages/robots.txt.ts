// /robots.txt: everything can be read but the counters and the downloads (GIFs of several MB, on GitHub).
// /live/ stays open: it draws the previews inside the pages.
import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nDisallow: /api/\nDisallow: /download/\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
