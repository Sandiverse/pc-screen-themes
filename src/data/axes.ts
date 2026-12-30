// Variant axes: the ways one design comes in (colour, NZXT CAM layout, …). Every file in the manifest carries
// its value on each axis; the detail page shows one selector per axis that has more than one value.
// A new kind of variant = one entry here (plus files whose `axes` use it).
import type { Text } from '../i18n';
import manifest from './manifest.json';
import { SCREENS } from './screens';

export interface AxisValue {
  label: Text;
  swatches?: string[]; // colour dots
  icon?: string; // small drawing (see LayoutIcon.astro)
}

export interface Axis {
  id: string;
  label: Text;
  hint?: Text;
  order: string[]; // how values are listed; unknown values go last
  values: Record<string, AxisValue>;
}

// Kraken colours and themes come from kraken-elite-360/palette.js, through the manifest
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
const THEME_KEYS = [...ORDER.filter((k) => k in PALETTE.themes), ...PALETTE.order.filter((k) => !ORDER.includes(k))];

// in the order the detail page lists the selectors
export const AXES: Record<string, Axis> = {
  // the cooler's LCD (screens.ts). Square versions are full-screen only, so CAM's layouts belong to round ones
  screen: {
    id: 'screen',
    label: { en: 'Your screen', es: 'Tu pantalla' },
    order: SCREENS.map((s) => s.id),
    values: Object.fromEntries(SCREENS.map((s) => [s.id, { label: s.name, icon: s.id }])),
  },
  layout: {
    id: 'layout',
    label: { en: 'CAM layout', es: 'Modo de CAM' },
    hint: {
      en: 'Pick the mode you use in NZXT CAM: Dual, Single or Triple Infographic + GIF.',
      es: 'Elige el mismo modo que usas en NZXT CAM: Dual, Single o Triple Infographic + GIF.',
    },
    order: ['dual', 'single', 'triple', 'full'],
    values: {
      dual: { label: { en: 'Dual', es: 'Dual' }, icon: 'dual' },
      single: { label: { en: 'Single', es: 'Single' }, icon: 'single' },
      triple: { label: { en: 'Triple', es: 'Triple' }, icon: 'triple' },
      // no CAM numbers: the design fills the middle (CAM's plain GIF mode); only some designs have it
      full: { label: { en: 'Full screen', es: 'Pantalla completa' }, icon: 'full' },
    },
  },
  colour: {
    id: 'colour',
    label: { en: 'Colour', es: 'Color' },
    order: THEME_KEYS,
    values: Object.fromEntries(THEME_KEYS.map((k) => [k, themeValue(k)])),
  },
  orientation: {
    id: 'orientation',
    label: { en: 'Orientation', es: 'Orientación' },
    hint: {
      en: 'Vertical themes (462×1920) are for the screen standing upright. Each orientation is its own theme, so you can install both.',
      es: 'Los temas verticales (462×1920) son para la pantalla de pie. Cada orientación es un tema aparte, así que puedes instalar los dos.',
    },
    order: ['horizontal', 'vertical'],
    values: {
      horizontal: { label: { en: 'Horizontal', es: 'Horizontal' }, icon: 'horizontal' },
      vertical: { label: { en: 'Vertical', es: 'Vertical' }, icon: 'vertical' },
    },
  },
};

export const AXIS_ORDER = Object.keys(AXES);
/** How a variant's values are joined into its key, the address of the detail page (#morado.full), and how variants sort. */
export const KEY_ORDER = ['colour', 'layout', 'orientation', 'screen'];

/** A value's label/swatches, with a design's own overrides (e.g. XYZ colour schemes) taking precedence. */
export function axisValue(axis: string, value: string, overrides?: Record<string, Record<string, AxisValue>>): AxisValue {
  return overrides?.[axis]?.[value] ?? AXES[axis]?.values[value] ?? { label: { en: value, es: value } };
}

export function valueRank(axis: string, value: string): number {
  const i = AXES[axis]?.order.indexOf(value) ?? -1;
  return i < 0 ? 999 : i;
}
