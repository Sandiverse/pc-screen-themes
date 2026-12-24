// Variant axes: the ways one design comes in (colour, NZXT CAM layout, …). Every file in the manifest carries
// its value on each axis; the detail page shows one selector per axis that has more than one value.
// A new kind of variant = one entry here (plus files whose `axes` use it).
import type { Text } from '../i18n';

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

const HEX: Record<string, string> = { verde: '#39ff14', morado: '#9400ff', cyan: '#00ffff' };

/** Swatch colours for a colour key such as 'morado-verde' (structure, then live parts). */
export function swatches(key: string): string[] {
  return key.split('-').map((c) => HEX[c] ?? '#888');
}

/** Colour for the sample CAM temperatures: the live colour, purple lightened to stay readable. */
export function camColor(colors: string[] = []): string {
  const live = colors.at(-1) ?? HEX.verde;
  return live === HEX.morado ? '#c08bff' : live;
}

const colour = (en: string, es: string, key: string): AxisValue => ({ label: { en, es }, swatches: swatches(key) });

export const AXES: Record<string, Axis> = {
  colour: {
    id: 'colour',
    label: { en: 'Colour', es: 'Color' },
    order: ['verde', 'morado', 'cyan', 'morado-verde', 'morado-cyan', 'cyan-verde'],
    values: {
      verde: colour('Green', 'Verde', 'verde'),
      morado: colour('Purple', 'Morado', 'morado'),
      cyan: colour('Cyan', 'Cian', 'cyan'),
      'morado-verde': colour('Purple + green', 'Morado + verde', 'morado-verde'),
      'morado-cyan': colour('Purple + cyan', 'Morado + cian', 'morado-cyan'),
      'cyan-verde': colour('Cyan + green', 'Cian + verde', 'cyan-verde'),
    },
  },
  layout: {
    id: 'layout',
    label: { en: 'CAM layout', es: 'Modo de CAM' },
    hint: {
      en: 'Pick the mode you use in NZXT CAM: Dual, Single or Triple Infographic + GIF.',
      es: 'Elige el mismo modo que usas en NZXT CAM: Dual, Single o Triple Infographic + GIF.',
    },
    order: ['dual', 'single', 'triple'],
    values: {
      dual: { label: { en: 'Dual', es: 'Dual' }, icon: 'dual' },
      single: { label: { en: 'Single', es: 'Single' }, icon: 'single' },
      triple: { label: { en: 'Triple', es: 'Triple' }, icon: 'triple' },
    },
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

/** A value's label/swatches, with a design's own overrides (e.g. XYZ colour schemes) taking precedence. */
export function axisValue(axis: string, value: string, overrides?: Record<string, Record<string, AxisValue>>): AxisValue {
  return overrides?.[axis]?.[value] ?? AXES[axis]?.values[value] ?? { label: { en: value, es: value } };
}

export function valueRank(axis: string, value: string): number {
  const i = AXES[axis]?.order.indexOf(value) ?? -1;
  return i < 0 ? 999 : i;
}
