// Make your dragon: its choices (src/data/dragon.json, from the workspace's dragon-palette.js) and the code that stands for
// one in a link, '#strip.negro-cobre-lava-…' or '#round.dual.negro-cobre-lava-…': the values in the order of PARTS. A code
// that says less than everything gets the usual values for the rest, so an old link keeps working if something is added.
import data from '../data/dragon.json';

export type ScreenKind = 'strip' | 'round';
export type Options = Record<string, string>;   // one value for each of PARTS
export interface Dragon { screen: ScreenKind; cam: string; o: Options }
interface Choice { name: string[]; dot: string[] }
interface Raw { [part: string]: string | Record<string, string> }

export const CAMS = ['full', 'dual', 'single', 'triple'];
export const GAUGES = ['CPU', 'GPU', 'RAM'];   // the strip's instruments, each with its stone
export const PARTS = ['dragon', 'accent', 'sky', 'metal', 'screws', 'jewels', 'ball', ...GAUGES];
export const SETS: Record<string, Record<string, Choice>> = { ...data.sets, ball: data.sets.gem, CPU: data.sets.gem, GPU: data.sets.gem, RAM: data.sets.gem };
export const MARK = data.mark;

const flat = (raw: Raw): Options => Object.fromEntries(PARTS.map((p) => [p, GAUGES.includes(p) ? (raw.gems as Record<string, string>)[p] : (raw[p] as string)]));
export const USUAL = flat(data.usual);
/** As the page that draws it wants them. */
export const nested = (o: Options) => ({ ...Object.fromEntries(PARTS.filter((p) => !GAUGES.includes(p)).map((p) => [p, o[p]])), gems: Object.fromEntries(GAUGES.map((g) => [g, o[g]])) });
export const tidy = (o: Partial<Options>): Options => Object.fromEntries(PARTS.map((p) => [p, Object.hasOwn(SETS[p], o[p] ?? '') ? o[p]! : USUAL[p]]));

export const code = ({ screen, cam, o }: Dragon) => [screen, ...(screen === 'round' ? [cam] : []), PARTS.slice(0, screen === 'round' ? 7 : 10).map((p) => o[p]).join('-')].join('.');
export function decode(text: string): Dragon | undefined {
  const [screen, ...rest] = text.replace(/^#/, '').split('.');
  if (screen !== 'strip' && screen !== 'round') return;
  const cam = screen === 'round' && CAMS.includes(rest[0]) ? rest.shift()! : 'full', values = (rest[0] ?? '').split('-');
  return { screen, cam, o: tidy(Object.fromEntries(PARTS.map((p, i) => [p, values[i]]))) };
}

/** The fixed combinations, whose files are ready: Dragon….vmax and dragon-<key>[-<cam>].gif. */
export const READY = Object.entries(data.ready).map(([key, r]) => ({ key, name: r.name, title: r.file, o: flat(r.o) }));
export const readyFile = (r: { key: string; title: string }, screen: ScreenKind, cam: string) => (screen === 'strip' ? `${r.title}.vmax` : `dragon-${r.key}${cam === 'dual' ? '' : `-${cam}`}.gif`);
/** The fixed combination these choices are, if they are one. */
export const readyOf = ({ screen, o }: Dragon) => READY.find((r) => PARTS.slice(0, screen === 'round' ? 7 : 10).every((p) => r.o[p] === o[p]));
