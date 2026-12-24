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
  kicker: string; // small line above the section title
  shape: 'round' | 'strip'; // how previews are framed
  intro: UiKey;
  groups?: Group[]; // optional sections inside the device (designs name their group)
  download: UiKey;
  specs: (lang: Lang, seconds?: number) => string;
}

export const DEVICES: Device[] = [
  {
    id: 'kraken',
    name: 'NZXT Kraken Elite 360',
    short: 'Kraken Elite 360',
    kicker: 'NZXT · 640×640',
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
    kicker: 'XYZ · 1920×462',
    shape: 'strip',
    intro: 'xyzText',
    download: 'downloadVmax',
    specs: (lang, seconds) => t(lang, 'xyzSpecs', { s: seconds ?? '' }),
  },
];

export const deviceById = (id: string): Device => {
  const d = DEVICES.find((x) => x.id === id);
  if (!d) throw new Error(`unknown device ${id}`);
  return d;
};
