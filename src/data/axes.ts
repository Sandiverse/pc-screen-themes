// Variant axes: the ways one design comes in (colour, NZXT CAM layout, …). Every file in the manifest carries
// its value on each axis; the detail page shows one selector per axis that has more than one value.
// A new kind of variant = one entry here (plus files whose `axes` use it).
import type { Text } from '../i18n';
import manifest from './manifest.json';
import { SCREENS } from './screens';

export interface AxisValue {
  label: Text;
  swatches?: string[]; // colour dots
  metal?: boolean; // its dot shines, so gold isn't taken for amber or silver for white
  filter?: string; // a design's own finish: the home page's colour that finds it (jade → verde)
}

export interface Axis {
  id: string;
  label: Text;
  order: string[]; // how values are listed; unknown values go last
  values: Record<string, AxisValue>;
}

// Kraken colours and themes come from aio-coolers/palette.js, through the manifest
const PALETTE = (manifest as { palette?: { colors: Record<string, string>; themes: Record<string, string[]>; order: string[] } })
  .palette ?? { colors: {}, themes: {}, order: [] };
const HEX = PALETTE.colors;
const NAME: Record<string, [string, string]> = {
  verde: ['Green', 'Verde'], morado: ['Purple', 'Morado'], cyan: ['Cyan', 'Cian'], rojo: ['Red', 'Rojo'],
  naranja: ['Orange', 'Naranja'], ambar: ['Amber', 'Ámbar'], rosa: ['Pink', 'Rosa'], azul: ['Blue', 'Azul'],
  blanco: ['White', 'Blanco'],
};
// how the colour selector lists them: single colours along the spectrum, then the two-colour themes
const ORDER = [
  'verde', 'cyan', 'azul', 'morado', 'rosa', 'rojo', 'naranja', 'ambar', 'blanco',
  'morado-verde', 'morado-cyan', 'cyan-verde', 'morado-rosa', 'rosa-cyan', 'azul-cyan', 'azul-naranja',
  'rojo-naranja', 'blanco-rojo', 'blanco-cyan',
];

/** Swatch colours for a theme such as 'morado-verde' (structure, then live parts). */
export function swatches(key: string): string[] {
  const [a, b] = PALETTE.themes[key] ?? key.split('-');
  return (a === b || !b ? [a] : [a, b]).map((c) => HEX[c] ?? '#888');
}

/** Colour for the sample CAM temperatures: the live colour, lifted toward white if it reads dark. */
export function camColor(colors: string[] = []): string {
  const live = colors.at(-1) ?? '#39ff14';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(live.slice(i, i + 2), 16));
  if (0.2126 * r + 0.7152 * g + 0.0722 * b >= 110) return live;
  return `rgb(${[r, g, b].map((v) => Math.round(v + (255 - v) * 0.45)).join(',')})`;
}

function themeValue(key: string): AxisValue {
  const parts = PALETTE.themes[key] ?? key.split('-');
  const names = (parts[0] === parts[1] ? [parts[0]] : parts).map((c) => NAME[c] ?? [c, c]);
  const label = (i: 0 | 1) => names.map((n, j) => (j ? n[i].toLowerCase() : n[i])).join(' + ');
  return { label: { en: label(0), es: label(1) }, swatches: swatches(key) };
}
// the full-colour designs come in their own colours ('original'); each says which in catalog.ts
const THEME_KEYS = [...ORDER.filter((k) => k in PALETTE.themes), ...PALETTE.order.filter((k) => !ORDER.includes(k))];

// in the order the detail page lists the selectors: the screen comes last because the visitor usually chose it on the
// home page, so there it is the check before downloading
export const AXES: Record<string, Axis> = {
  orientation: {
    id: 'orientation',
    label: { en: 'Orientation', es: 'Orientación' },
    order: ['horizontal', 'vertical'],
    values: {
      horizontal: { label: { en: 'Horizontal', es: 'Horizontal' } },
      vertical: { label: { en: 'Vertical', es: 'Vertical' } },
    },
  },
  colour: {
    id: 'colour',
    label: { en: 'Colour', es: 'Color' },
    order: [...THEME_KEYS.flatMap((k) => (k === 'blanco' ? [k, 'dorado', 'plateado'] : [k])), 'original', 'plata', 'jade', 'oro', 'negro'],
    values: {
      ...Object.fromEntries(THEME_KEYS.map((k) => [k, themeValue(k)])),
      // only in the home page's filter: no file says so, the finishes do (`filter`)
      dorado: { label: { en: 'Gold', es: 'Dorado' }, swatches: ['#c98a1e', '#ffe7a3'], metal: true },
      plateado: { label: { en: 'Silver', es: 'Plateado' }, swatches: ['#8a93a3', '#ffffff'], metal: true },
    },
  },
  // the stone in a design that has one. Every colour has its usual stone; the ones that come with others list them here
  gem: {
    id: 'gem',
    label: { en: 'Gem', es: 'Gema' },
    order: ['topacio', 'diamante', 'esmeralda', 'zafiro', 'amatista', 'rubi'],
    values: {
      topacio: { label: { en: 'Yellow diamond', es: 'Diamante amarillo' }, swatches: ['#f2d21c'] },
      diamante: { label: { en: 'Diamond', es: 'Diamante' }, swatches: ['#e9eef5'] },
      esmeralda: { label: { en: 'Emerald', es: 'Esmeralda' }, swatches: ['#16b45c'] },
      zafiro: { label: { en: 'Sapphire', es: 'Zafiro' }, swatches: ['#2c63f0'] },
      amatista: { label: { en: 'Amethyst', es: 'Amatista' }, swatches: ['#a13be6'] },
      rubi: { label: { en: 'Ruby', es: 'Rubí' }, swatches: ['#e0173a'] },
    },
  },
  // for animals (none listed now): each design says what its breeds are called (catalog.ts)
  breed: {
    id: 'breed',
    label: { en: 'Breed', es: 'Raza' },
    order: ['naranja', 'negro', 'siames', 'esmoquin', 'calico', 'gris', 'persa', 'atigrado', 'shiba', 'husky', 'golden', 'corgi', 'beagle', 'pug', 'dalmata', 'caniche'],
    values: {},
  },
  layout: {
    id: 'layout',
    label: { en: 'CAM mode', es: 'Modo de CAM' },
    order: ['dual', 'single', 'triple', 'full'],
    values: {
      dual: { label: { en: 'Dual', es: 'Dual' } },
      single: { label: { en: 'Single', es: 'Single' } },
      triple: { label: { en: 'Triple', es: 'Triple' } },
      // no CAM numbers: the design fills the middle (CAM's plain GIF mode); only some designs have it
      full: { label: { en: 'Full', es: 'Completa' } },
    },
  },
  // the cooler's LCD (screens.ts). Square versions are full-screen only, so CAM's modes belong to round ones
  screen: {
    id: 'screen',
    label: { en: 'Your screen', es: 'Tu pantalla' },
    order: SCREENS.map((s) => s.id),
    values: Object.fromEntries(SCREENS.map((s) => [s.id, { label: s.name }])),
  },
};

export const AXIS_ORDER = Object.keys(AXES);
/** How a variant's values are joined into its key, the address of the detail page (#morado.full), and how variants sort. */
export const KEY_ORDER = ['colour', 'gem', 'breed', 'layout', 'orientation', 'screen'];

/** Whether a file has its colour's usual gem (or none). Only the others name theirs: dragon-negro-rubi-full.gif, #negro.rubi.full. */
export const usualGem = (f: { file: string; axes: Record<string, string | undefined> }) => !f.axes.gem || !f.file.includes(`-${f.axes.gem}`);

/** A value's label/swatches, with a design's own overrides (e.g. XYZ colour schemes) taking precedence. */
export function axisValue(axis: string, value: string, overrides?: Record<string, Record<string, AxisValue>>): AxisValue {
  return overrides?.[axis]?.[value] ?? AXES[axis]?.values[value] ?? { label: { en: value, es: value } };
}

export function valueRank(axis: string, value: string): number {
  const i = AXES[axis]?.order.indexOf(value) ?? -1;
  return i < 0 ? 999 : i;
}
