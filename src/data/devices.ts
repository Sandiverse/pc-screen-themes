// The screens the gallery supports. A new screen = one entry here, its install steps component
// (src/components/install/), an adapter in scripts/build_assets.py and its designs in catalog.ts.
import { t, type Lang, type Text, type UiKey } from '../i18n';

export type DeviceId = 'kraken' | 'xyz';

export interface Group {
  id: string;
  title: UiKey;
  text: UiKey;
  tag: UiKey;
  tagClass?: string;
}

export interface Device {
  id: DeviceId; // URL segment and the manifest's `device`
  name: Text; // full name
  short: Text; // navigation label
  title: Text; // after a design's name in its page's title, so searches for the hardware find it
  brands: string; // small line above the name on the home page
  resolution?: string; // shown with the name on every design page; a cooler's depends on the screen (screens.ts)
  shape: 'lcd' | 'strip'; // how previews are framed; an lcd is round unless its data-screen says square or mini
  intro: UiKey;
  groups?: Group[]; // optional sections inside the device (designs name their group)
  download: UiKey;
  specs: (lang: Lang, seconds?: number, vertical?: boolean, px?: number) => string; // vertical: the design also comes upright; px: a cooler's LCD
}

export const DEVICES: Device[] = [
  {
    // every AIO cooler with a screen; the id is older than that, and addresses, votes and files use it
    id: 'kraken',
    name: { en: 'AIO coolers with a screen', es: 'Coolers AIO con pantalla' },
    short: { en: 'AIO coolers', es: 'Coolers AIO' },
    title: { en: 'GIF for NZXT Kraken and other AIO coolers', es: 'GIF para NZXT Kraken y otros coolers AIO' },
    brands: 'NZXT Kraken · Corsair · Lian Li · Thermaltake',
    shape: 'lcd',
    intro: 'krakenText',
    groups: [
      { id: 'full', title: 'krakenFull', text: 'krakenFullText', tag: 'layoutFull' },
      { id: 'temp', title: 'krakenTemp', text: 'krakenTempText', tag: 'layoutTemp', tagClass: 'temp' },
    ],
    download: 'downloadGif',
    specs: (lang, _seconds, _vertical, px) => t(lang, 'krakenSpecs', { px: px ?? 640 }),
  },
  {
    id: 'xyz',
    name: { en: 'XYZ VIEW PRO MSD901', es: 'XYZ VIEW PRO MSD901' },
    short: { en: 'XYZ ViewPro MSD901', es: 'XYZ ViewPro MSD901' },
    title: { en: 'XYZ VIEW PRO MSD901', es: 'XYZ VIEW PRO MSD901' },
    brands: 'XYZ · 1920×462',
    resolution: '1920×462',
    shape: 'strip',
    intro: 'xyzText',
    download: 'downloadVmax',
    specs: (lang, seconds, vertical) => t(lang, vertical ? 'xyzSpecsBoth' : 'xyzSpecs', { s: seconds ?? '' }),
  },
];

export const deviceById = (id: string): Device => {
  const d = DEVICES.find((x) => x.id === id);
  if (!d) throw new Error(`unknown device ${id}`);
  return d;
};
