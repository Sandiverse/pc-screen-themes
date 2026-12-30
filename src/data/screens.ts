// The LCDs of AIO coolers, and which cooler has which. A visitor picks one on the home page or on a design's page, and
// every preview takes its shape. The sizes are the renderer's (SCREENS in kraken-elite-360/cam-layouts.js).
// Before adding a cooler, check its shape on the maker's page or photos: a round glass can hide a square LCD, and
// spec tables rarely say it. `tested` is only for coolers someone has really tried the GIFs on.
import type { Text } from '../i18n';

export type ScreenId = 'round' | 'square' | 'mini';

export interface Screen {
  id: ScreenId;
  name: Text;
  models: string; // the coolers it stands for, on the home page's tiles
  px: number;
  fits: Text; // under the selector on a design's page
}

export const SCREENS: Screen[] = [
  {
    id: 'round', px: 640,
    name: { en: 'Round', es: 'Redonda' },
    models: 'Kraken Elite, Kraken Z, Kraken Plus (2026), Corsair TITAN RX LCD, Lian Li LCD‑C',
    fits: {
      en: 'Tested on a Kraken Elite 360. Other round coolers should scale the GIF to their screen; not tested yet.',
      es: 'Probado en un Kraken Elite 360. Los demás coolers redondos deberían ajustar el GIF a su pantalla; aún sin probar.',
    },
  },
  {
    id: 'square', px: 480,
    name: { en: 'Square', es: 'Cuadrada' },
    models: 'Lian Li LCD‑S, Thermaltake MAGFloe Ultra, Thermaltake TH V3 Ultra',
    fits: {
      en: 'Redrawn for square screens, at 480×480: Lian Li HydroShift II LCD‑S and Thermaltake’s 3.95″ LCDs. Not tested on a real one yet.',
      es: 'Redibujado para pantallas cuadradas, a 480×480: Lian Li HydroShift II LCD‑S y las de 3.95″ de Thermaltake. Aún sin probar en una real.',
    },
  },
  {
    id: 'mini', px: 240,
    name: { en: 'Small square', es: 'Cuadrada pequeña' },
    models: 'Kraken 240 / 280 / 360 (2023), Kraken Plus (2024)',
    fits: {
      en: 'Redrawn for 240×240, with bigger text and lines: Kraken 240, 280 and 360 (2023) and Kraken Plus (2024). Not tested on a real one yet.',
      es: 'Redibujado para 240×240, con letras y trazos más grandes: Kraken 240, 280 y 360 (2023) y Kraken Plus (2024). Aún sin probar en una real.',
    },
  },
];

export const screenById = (id: string) => SCREENS.find((s) => s.id === id);

export interface Cooler { name: string; lcd: string; screen: ScreenId; tested?: Text }
export const COOLERS: Cooler[] = [
  { name: 'NZXT Kraken Elite 240 / 280 / 360 / 420', lcd: '2.72″, 640×640', screen: 'round', tested: { en: 'Tested on the 360', es: 'Probado en el 360' } },
  { name: 'NZXT Kraken Plus 360 RGB (2026)', lcd: '1.8″, 360×360', screen: 'round' },
  { name: 'NZXT Kraken Z', lcd: '2.36″, 320×320', screen: 'round' },
  { name: 'NZXT Kraken Plus (2024)', lcd: '1.54″, 240×240', screen: 'mini' },
  { name: 'NZXT Kraken 240 / 280 / 360 (2023)', lcd: '1.54″, 240×240', screen: 'mini' },
  { name: 'Corsair iCUE LINK TITAN RX LCD', lcd: '2.1″, 480×480', screen: 'round' },
  { name: 'Lian Li HydroShift II LCD‑C', lcd: '2.1″, 480×480', screen: 'round' },
  { name: 'Lian Li HydroShift II LCD‑S', lcd: '3.4″, 480×480', screen: 'square' },
  { name: 'Thermaltake MAGFloe 360 Ultra', lcd: '3.95″, 480×480', screen: 'square' },
  { name: 'Thermaltake TH360 V3 Ultra', lcd: '3.95″, 720×720', screen: 'square' },
];
