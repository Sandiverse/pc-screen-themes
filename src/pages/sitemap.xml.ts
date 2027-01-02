// /sitemap.xml: every page in both languages, when it last changed, and each design's picture.
import type { APIRoute } from 'astro';
import { COOLER_PAGES } from '../data/coolers';
import { DESIGNS } from '../data/catalog';
import { NEWS } from '../data/news';
import { LANGS, href } from '../i18n';
import { changed } from '../lib/seo';

export const prerender = true;

const latest = NEWS[0].date;
const pages: { path: string; date?: string; images?: string[] }[] = [
  { path: '', date: latest },
  ...COOLER_PAGES.map((c) => ({ path: c.id, date: c.updated })),
  { path: 'create', date: latest, images: ['/previews/dragon/strip.webp', '/previews/dragon/round.webp'] },
  { path: 'news', date: latest },
  { path: 'install' },
  ...DESIGNS.map((d) => ({ path: `${d.device}/${d.id}`, date: changed(d), images: [d.featured.og ?? d.featured.poster] })),
];

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const urls = pages.flatMap(({ path, date, images = [] }) => LANGS.map((lang) => `  <url>
    <loc>${abs(href(lang, path))}</loc>${date ? `\n    <lastmod>${date}</lastmod>` : ''}
${[...LANGS.map((l) => [l, l]), ['x-default', 'en']].map(([code, l]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${abs(href(l as 'en' | 'es', path))}"/>`).join('\n')}
${images.map((i) => `    <image:image><image:loc>${abs(i)}</image:loc></image:image>\n`).join('')}  </url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
