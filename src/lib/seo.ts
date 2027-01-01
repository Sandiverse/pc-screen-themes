// Build time: what search engines read.
import { fill, t, type Lang } from '../i18n';
import { RELEASES } from '../data/versions';
import type { Design } from '../data/catalog';

/** The trail of a page under the home page, for schema.org: [name, address] pairs. */
export const breadcrumbs = (site: URL, lang: Lang, ...trail: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[t(lang, 'siteName'), `/${lang}/`], ...trail].map(([name, to], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: new URL(to, site).href,
  })),
});

/** A design's description for search results: how it looks and what it is for. Results cut it at about 160 characters, so
 *  when it is longer, what it is for goes first. */
export function describe(design: Design, lang: Lang): string {
  const looks = design.blurb[lang];
  const colours = new Set(design.variants.map((v) => v.axes.colour)).size;
  const what = design.device === 'xyz' ? t(lang, 'metaXyz') : design.scene ? t(lang, 'metaScene') : fill(t(lang, design.axes.includes('screen') ? 'metaGif' : 'metaGifRound'), { n: colours });
  return looks.length + what.length < 175 ? `${looks} ${what}` : `${what} ${looks.split('. ')[0].replace(/\.$/, '')}.`;
}

/** The date of a design's newest file. */
export const changed = (design: Design) => design.variants.map((v) => RELEASES[v.release].date).sort().at(-1)!;
