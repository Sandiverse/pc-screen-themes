// The screens the gallery supports. A new screen = one entry here, its install steps component
// (src/components/install/), an adapter in scripts/build_assets.py and its designs in catalog.ts.
import { t, type Lang, type Text, type UiKey } from '../i18n';

export type DeviceId = 'kraken' | 'xyz';

export interface Device {
  id: DeviceId; // URL segment and the manifest's `device`
  title: Text; // after a design's name in its page's title, so searches for the hardware find it
  shape: 'lcd' | 'strip'; // how previews are framed; an lcd is round unless its data-screen says square or mini
  download: UiKey;
  specs: (lang: Lang, seconds?: number, vertical?: boolean, px?: number, fps?: number) => string; // vertical: the design also comes upright; px: a cooler's LCD
}

export const DEVICES: Device[] = [
  {
    // every AIO cooler with a screen; the id is older than that, and addresses, votes and files use it
    id: 'kraken',
    title: { en: 'Free GIF for NZXT Kraken and AIO LCDs', es: 'GIF gratis para NZXT Kraken y coolers AIO' },
    shape: 'lcd',
    download: 'downloadGif',
    specs: (lang, seconds, _vertical, px, fps) => t(lang, 'krakenSpecs', { px: px ?? 640, fps: fps ?? 25, s: new Intl.NumberFormat(lang).format(seconds ?? 6) }),
  },
  {
    id: 'xyz',
    title: { en: 'Free theme for XYZ VIEW PRO MSD901', es: 'Tema gratis para XYZ VIEW PRO MSD901' },
    shape: 'strip',
    download: 'downloadVmax',
    specs: (lang, seconds, vertical) => t(lang, vertical ? 'xyzSpecsBoth' : 'xyzSpecs', { s: seconds ?? '' }),
  },
];

export const deviceById = (id: string): Device => {
  const d = DEVICES.find((x) => x.id === id);
  if (!d) throw new Error(`unknown device ${id}`);
  return d;
};
