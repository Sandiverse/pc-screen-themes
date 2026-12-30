// The screens themes are made for: three LCDs of AIO coolers and the XYZ strip. A visitor picks one, on the home page or
// on a design's page, and sees only what fits it. The LCD sizes are the renderer's (SCREENS in
// kraken-elite-360/cam-layouts.js).
// Before adding a cooler, check its shape on the maker's page or photos: a round glass can hide a square LCD, and
// spec tables rarely say it. `tested` is only for coolers someone has really tried the GIFs on.
import type { Text } from '../i18n';

export type ScreenId = 'round' | 'square' | 'mini' | 'xyz';

export interface Screen {
  id: ScreenId;
  name: Text;
  brands: string; // on its tile
  models: Text; // under the tiles, for the chosen one
  px?: number; // a cooler's LCD
  tested?: Text; // unset: nobody has told us yet how it looks on a real one
}

/** The coolers' LCDs: the values of the `screen` axis. */
export const SCREENS: Screen[] = [
  {
    id: 'round', px: 640,
    name: { en: 'Round', es: 'Redonda' },
    brands: 'Kraken Elite, Corsair, Lian Li',
    models: {
      en: 'Kraken Elite, Kraken Z, Kraken Plus (2026), Corsair TITAN RX LCD and Lian Li LCD‑C.',
      es: 'Kraken Elite, Kraken Z, Kraken Plus (2026), Corsair TITAN RX LCD y Lian Li LCD‑C.',
    },
    tested: { en: 'Tested on a Kraken Elite 360.', es: 'Probado en un Kraken Elite 360.' },
  },
  {
    id: 'square', px: 480,
    name: { en: 'Square', es: 'Cuadrada' },
    brands: 'Lian Li, Thermaltake',
    models: {
      en: 'Lian Li LCD‑S, Thermaltake MAGFloe Ultra and TH V3 Ultra. Full-screen designs only, for now.',
      es: 'Lian Li LCD‑S, Thermaltake MAGFloe Ultra y TH V3 Ultra. Por ahora, solo diseños de pantalla completa.',
    },
  },
  {
    id: 'mini', px: 240,
    name: { en: 'Small', es: 'Pequeña' },
    brands: 'Kraken 2023, Kraken Plus 2024',
    models: {
      en: '1.54″ square screens: Kraken 240, 280 and 360 (2023) and Kraken Plus (2024). Full-screen designs only, for now.',
      es: 'Pantallas cuadradas de 1.54″: Kraken 240, 280 y 360 (2023) y Kraken Plus (2024). Por ahora, solo diseños de pantalla completa.',
    },
  },
];

export const STRIP: Screen = {
  id: 'xyz',
  name: { en: 'Strip', es: 'Alargada' },
  brands: 'XYZ ViewPro MSD901',
  models: { en: 'XYZ VIEW PRO MSD901, the 9.16″ screen.', es: 'XYZ VIEW PRO MSD901, la pantalla de 9.16″.' },
};

export const ALL_SCREENS = [...SCREENS, STRIP];
export const screenById = (id: string) => ALL_SCREENS.find((s) => s.id === id)!;

/** Every model, for the search by model (ScreenFinder.astro). */
export interface Model { name: string; lcd: string; screen: ScreenId; tested?: true }
export const MODELS: Model[] = [
  { name: 'NZXT Kraken Elite 240 / 280 / 360 / 420', lcd: '2.72″, 640×640', screen: 'round', tested: true },
  { name: 'NZXT Kraken Plus 360 RGB (2026)', lcd: '1.8″, 360×360', screen: 'round' },
  { name: 'NZXT Kraken Plus (2024)', lcd: '1.54″, 240×240', screen: 'mini' },
  { name: 'NZXT Kraken 240 / 280 / 360 (2023)', lcd: '1.54″, 240×240', screen: 'mini' },
  { name: 'NZXT Kraken Z', lcd: '2.36″, 320×320', screen: 'round' },
  { name: 'Corsair iCUE LINK TITAN RX LCD', lcd: '2.1″, 480×480', screen: 'round' },
  { name: 'Lian Li HydroShift II LCD‑C', lcd: '2.1″, 480×480', screen: 'round' },
  { name: 'Lian Li HydroShift II LCD‑S', lcd: '3.4″, 480×480', screen: 'square' },
  { name: 'Thermaltake MAGFloe 360 Ultra', lcd: '3.95″, 480×480', screen: 'square' },
  { name: 'Thermaltake TH360 V3 Ultra', lcd: '3.95″, 720×720', screen: 'square' },
  { name: 'XYZ VIEW PRO MSD901', lcd: '9.16″, 1920×462', screen: 'xyz', tested: true },
];
