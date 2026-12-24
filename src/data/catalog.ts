import manifest from './manifest.json';
import type { Text } from '../i18n';

// ---------------------------------------------------------------- colours

export const COLOUR_NAMES: Record<string, Text> = {
  verde: { en: 'Green', es: 'Verde' },
  morado: { en: 'Purple', es: 'Morado' },
  cyan: { en: 'Cyan', es: 'Cian' },
  'morado-verde': { en: 'Purple + green', es: 'Morado + verde' },
  'morado-cyan': { en: 'Purple + cyan', es: 'Morado + cian' },
  'cyan-verde': { en: 'Cyan + green', es: 'Cian + verde' },
};

const HEX: Record<string, string> = { verde: '#39ff14', morado: '#9400ff', cyan: '#00ffff' };

/** Swatch colours for a theme key such as 'morado-verde' (structure, then live parts). */
export function swatches(theme: string): string[] {
  return theme.split('-').map((c) => HEX[c] ?? '#888');
}

/** Colour for the sample CAM temperatures: the variant's live colour, purple lightened to stay readable. */
export function camColor(colors: string[]): string {
  const live = colors.at(-1) ?? '#39ff14';
  return live === HEX.morado ? '#c08bff' : live;
}

/** One downloadable file with its preview. */
export interface Variant {
  key: string; // stable id used by the picker
  label: Text;
  swatches: string[];
  file: string;
  bytes: number;
  video: string;
  poster: string;
  release: string; // GitHub release tag that holds this file's newest copy
}

interface ManifestFile {
  file: string;
  bytes: number;
  video: string;
  poster: string;
  sha256: string;
  release: string;
}

// ---------------------------------------------------------------- Kraken Elite 360

interface KrakenDef {
  id: string;
  layout: 'full' | 'temp';
  name: Text;
  blurb: Text;
}

const KRAKEN_DEFS: KrakenDef[] = [
  { id: 'jarvis', layout: 'full', name: { en: 'J.A.R.V.I.S.', es: 'J.A.R.V.I.S.' },
    blurb: { en: 'Holographic AI interface: counter-rotating rings, a radar sweep and voice bars around the core.',
             es: 'Interfaz holográfica de IA: anillos que giran en sentidos opuestos, un barrido de radar y barras de voz alrededor del núcleo.' } },
  { id: 'reactor', layout: 'full', name: { en: 'Reactor', es: 'Reactor' },
    blurb: { en: 'A plasma core pulsing inside a ring of containment cells, with particles in orbit.',
             es: 'Un núcleo de plasma que pulsa dentro de un anillo de celdas de contención, con partículas en órbita.' } },
  { id: 'turbina', layout: 'full', name: { en: 'Turbine', es: 'Turbina' },
    blurb: { en: 'A spinning turbine projected as a hologram, with rotor and airflow readouts.',
             es: 'Una turbina girando proyectada como holograma, con lecturas de rotor y flujo de aire.' } },
  { id: 'retina', layout: 'full', name: { en: 'Retina Scan', es: 'Escáner de retina' },
    blurb: { en: 'A biometric eye scan: a living iris, a sweeping scan line and a progress readout.',
             es: 'Un escaneo biométrico del ojo: un iris vivo, una línea de escaneo y un indicador de progreso.' } },
  { id: 'tunel', layout: 'full', name: { en: 'Hyperspace', es: 'Hiperespacio' },
    blurb: { en: 'A hexagonal corridor rushing toward you, endlessly.',
             es: 'Un corredor hexagonal que viene hacia ti sin parar.' } },
  { id: 'jarvis-temp', layout: 'temp', name: { en: 'J.A.R.V.I.S. Temp', es: 'J.A.R.V.I.S. Temp' },
    blurb: { en: 'The J.A.R.V.I.S. interface with a dark centre for CAM’s temperatures.',
             es: 'La interfaz J.A.R.V.I.S. con el centro oscuro para las temperaturas de CAM.' } },
  { id: 'reactor-temp', layout: 'temp', name: { en: 'Reactor Temp', es: 'Reactor Temp' },
    blurb: { en: 'The reactor’s containment ring framing the temperatures, with the core below.',
             es: 'El anillo de contención del reactor enmarcando las temperaturas, con el núcleo abajo.' } },
  { id: 'turbina-temp', layout: 'temp', name: { en: 'Turbine Temp', es: 'Turbina Temp' },
    blurb: { en: 'The turbine above, its holographic base below, the temperatures in between.',
             es: 'La turbina arriba, su base holográfica abajo y las temperaturas en medio.' } },
  { id: 'tunel-temp', layout: 'temp', name: { en: 'Hyperspace Temp', es: 'Hiperespacio Temp' },
    blurb: { en: 'The hyperspace corridor with a calm band for the temperatures.',
             es: 'El corredor del hiperespacio con una franja tranquila para las temperaturas.' } },
  { id: 'medidores', layout: 'temp', name: { en: 'Gauges', es: 'Medidores' },
    blurb: { en: 'A thermal monitor: segmented load bar, side gauges and a performance profile.',
             es: 'Un monitor térmico: barra de carga segmentada, medidores laterales y perfil de rendimiento.' } },
  { id: 'dividida', layout: 'temp', name: { en: 'Dual Core', es: 'Núcleo dual' },
    blurb: { en: 'A split face: hex cells drifting up on one side, a dot grid falling on the other.',
             es: 'Una cara dividida: celdas hexagonales subiendo de un lado y una cuadrícula de puntos cayendo del otro.' } },
  { id: 'orbita', layout: 'temp', name: { en: 'Orbit', es: 'Órbita' },
    blurb: { en: 'A planet’s glowing horizon with a satellite crossing the sky.',
             es: 'El horizonte brillante de un planeta con un satélite cruzando el cielo.' } },
  { id: 'monitor', layout: 'temp', name: { en: 'Signal Monitor', es: 'Monitor de señal' },
    blurb: { en: 'Equalizer bars above, a load graph below.',
             es: 'Barras de ecualizador arriba y una gráfica de carga abajo.' } },
  { id: 'synthwave', layout: 'temp', name: { en: 'Synthwave', es: 'Synthwave' },
    blurb: { en: 'A retro sunset over neon mountains and a scrolling grid.',
             es: 'Un atardecer retro sobre montañas neón y una cuadrícula en movimiento.' } },
  { id: 'terminal', layout: 'temp', name: { en: 'Terminal', es: 'Terminal' },
    blurb: { en: 'A shell session typing commands to your cooler.',
             es: 'Una sesión de terminal escribiéndole comandos a tu enfriador.' } },
  { id: 'codigo', layout: 'temp', name: { en: 'Code', es: 'Código' },
    blurb: { en: 'A code editor typing the program that reads your sensors.',
             es: 'Un editor de código escribiendo el programa que lee tus sensores.' } },
  { id: 'lluvia', layout: 'temp', name: { en: 'Digital Rain', es: 'Lluvia digital' },
    blurb: { en: 'Columns of glyphs raining down around the temperatures.',
             es: 'Columnas de caracteres cayendo alrededor de las temperaturas.' } },
  { id: 'git', layout: 'temp', name: { en: 'Git Graph', es: 'Git' },
    blurb: { en: 'A commit log above and a branching history graph below.',
             es: 'Un log de commits arriba y un grafo de ramas abajo.' } },
  { id: 'chip', layout: 'temp', name: { en: 'Chip', es: 'Chip' },
    blurb: { en: 'The temperatures sit on a processor die, with signals running along its pins.',
             es: 'Las temperaturas sobre el chip de un procesador, con señales corriendo por sus pines.' } },
];

export interface KrakenDesign extends KrakenDef {
  variants: Variant[];
}

const krakenFiles = manifest.kraken as Record<string, (ManifestFile & { theme: string })[]>;

export const KRAKEN: KrakenDesign[] = KRAKEN_DEFS.filter((d) => krakenFiles[d.id]).map((d) => ({
  ...d,
  variants: krakenFiles[d.id].map((v) => ({
    key: v.theme,
    label: COLOUR_NAMES[v.theme] ?? { en: v.theme, es: v.theme },
    swatches: swatches(v.theme),
    file: v.file,
    bytes: v.bytes,
    video: v.video,
    poster: v.poster,
    release: v.release,
  })),
}));

// ---------------------------------------------------------------- XYZ VIEW PRO MSD901

type Field = 'fieldClock' | 'fieldDate' | 'fieldCpu' | 'fieldGpu' | 'fieldNames' | 'fieldRam' | 'fieldNet' | 'fieldSpectrum';
const ALL_FIELDS: Field[] = ['fieldClock', 'fieldDate', 'fieldCpu', 'fieldGpu', 'fieldNames', 'fieldRam', 'fieldNet'];

interface XyzDef {
  id: string;
  name: Text;
  blurb: Text;
  fields: Field[];
  themes: { name: string; label: Text; swatches: string[] }[];
}

const XYZ_DEFS: XyzDef[] = [
  { id: 'jarvis', name: { en: 'J.A.R.V.I.S.', es: 'J.A.R.V.I.S.' },
    blurb: { en: 'The holographic AI interface across the strip: CPU and GPU gauges, a central core with the clock, and an audio spectrum that reacts to sound.',
             es: 'La interfaz holográfica de IA a lo largo de la pantalla: medidores de CPU y GPU, un núcleo central con la hora y un espectro de audio que reacciona al sonido.' },
    fields: [...ALL_FIELDS, 'fieldSpectrum'],
    themes: [
      { name: 'Jarvis', label: COLOUR_NAMES.morado, swatches: swatches('morado') },
      { name: 'JarvisNeon', label: COLOUR_NAMES['morado-verde'], swatches: swatches('morado-verde') },
    ] },
  { id: 'aurora', name: { en: 'Aurora HUD', es: 'Aurora HUD' },
    blurb: { en: 'Four glass panels for the clock, CPU, GPU and RAM + network, over a drifting aurora.',
             es: 'Cuatro paneles de vidrio para la hora, CPU, GPU y RAM + red, sobre una aurora en movimiento.' },
    fields: ALL_FIELDS,
    themes: [
      { name: 'AuroraHUD', label: { en: 'Original', es: 'Original' }, swatches: ['#2ee6ff', '#b278ff', '#40f5b0'] },
      { name: 'AuroraNeon', label: { en: 'Neon', es: 'Neón' }, swatches: swatches('verde-morado') },
    ] },
  { id: 'broadsheet', name: { en: 'Broadsheet', es: 'Broadsheet' },
    blurb: { en: 'A light theme: a newspaper front page with huge numbers and a scrolling news ticker.',
             es: 'Un tema claro: la portada de un periódico con números enormes y una cinta de noticias.' },
    fields: ALL_FIELDS,
    themes: [{ name: 'Broadsheet', label: { en: 'Newsprint', es: 'Papel periódico' }, swatches: ['#f2ead8', '#c8102e'] }] },
  { id: 'copperline', name: { en: 'Copperline', es: 'Copperline' },
    blurb: { en: 'A circuit board: the clock on an LCD module, CPU and GPU as chips, data pulses running along the traces.',
             es: 'Una placa de circuito: la hora en un módulo LCD, CPU y GPU como chips y pulsos de datos corriendo por las pistas.' },
    fields: ALL_FIELDS,
    themes: [{ name: 'Copperline', label: { en: 'Circuit board', es: 'Placa de circuito' }, swatches: ['#1f6f3f', '#d9822b'] }] },
  { id: 'lowtide', name: { en: 'Lowtide', es: 'Lowtide' },
    blurb: { en: 'A moonlit sea with a lighthouse: the readouts float in the sky and the bars rest on the horizon.',
             es: 'Un mar a la luz de la luna con un faro: los datos flotan en el cielo y las barras descansan en el horizonte.' },
    fields: ALL_FIELDS.filter((f) => f !== 'fieldNames'),
    themes: [{ name: 'Lowtide', label: { en: 'Moonlight', es: 'Luz de luna' }, swatches: ['#1b2a4a', '#e8e4d0'] }] },
  { id: 'walnut', name: { en: 'Walnut', es: 'Walnut' },
    blurb: { en: 'A 70s hi-fi receiver: walnut sides, a teal VFD clock and amber tuning dials.',
             es: 'Un receptor hi-fi de los 70: laterales de nogal, un reloj VFD verde azulado y diales ámbar.' },
    fields: ALL_FIELDS,
    themes: [{ name: 'Walnut', label: { en: 'Walnut', es: 'Nogal' }, swatches: ['#6b3e1f', '#3fe0d0', '#ffb000'] }] },
];

export interface XyzDesign extends Omit<XyzDef, 'themes'> {
  variants: (Variant & { seconds: number })[];
}

const xyzFiles = manifest.xyz as Record<string, ManifestFile & { seconds: number }>;

export const XYZ: XyzDesign[] = XYZ_DEFS.map(({ themes, ...d }) => ({
  ...d,
  variants: themes.filter((t) => xyzFiles[t.name]).map((t) => {
    const f = xyzFiles[t.name];
    return { key: t.name, label: t.label, swatches: t.swatches, file: f.file, bytes: f.bytes, video: f.video,
             poster: f.poster, release: f.release, seconds: f.seconds };
  }),
})).filter((d) => d.variants.length > 0);

export const COUNTS = {
  krakenDesigns: KRAKEN.length,
  krakenFiles: KRAKEN.reduce((n, d) => n + d.variants.length, 0),
  xyzDesigns: XYZ.length,
  xyzFiles: XYZ.reduce((n, d) => n + d.variants.length, 0),
};
