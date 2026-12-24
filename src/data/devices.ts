// The screens the gallery supports. A new screen = one entry here, its install steps component
// (src/components/install/), an adapter in scripts/build_assets.py and its designs in catalog.ts.
import { t, type Lang, type UiKey } from '../i18n';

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
  name: string; // full name
  short: string; // navigation label
  vendor: string; // brand shown before the resolution
  resolution: string; // screen resolution, shown with the name on the home page and every design page
  shape: 'round' | 'strip'; // how previews are framed
  intro: UiKey;
  groups?: Group[]; // optional sections inside the device (designs name their group)
  download: UiKey;
  specs: (lang: Lang, seconds?: number, vertical?: boolean) => string; // vertical: the design also comes upright
}

export const DEVICES: Device[] = [
  {
    id: 'kraken',
    name: 'NZXT Kraken Elite 360',
    short: 'Kraken Elite 360',
    vendor: 'NZXT',
    resolution: '640×640',
    shape: 'round',
    intro: 'krakenText',
    groups: [
      { id: 'full', title: 'krakenFull', text: 'krakenFullText', tag: 'layoutFull' },
      { id: 'temp', title: 'krakenTemp', text: 'krakenTempText', tag: 'layoutTemp', tagClass: 'temp' },
    ],
    download: 'downloadGif',
    specs: (lang) => t(lang, 'krakenSpecs'),
  },
  {
    id: 'xyz',
    name: 'XYZ VIEW PRO MSD901',
    short: 'XYZ ViewPro MSD901',
    vendor: 'XYZ',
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
