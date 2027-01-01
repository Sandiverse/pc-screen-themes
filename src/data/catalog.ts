// Designs: names and descriptions (en/es) per device, joined with the generated manifest (files, axes,
// releases, previews). A design's variants are every manifest file with its device + design id.
// featured.json picks, per design, the variant that cards and the detail page open on (a variant key or a
// colour); scripts/build_assets.py reads it too, for each design's social-preview image. Its krakenFull key
// picks the colour of the full-screen card that CAM designs with a full layout also get on the home page.
import manifest from './manifest.json';
import featured from './featured.json';
import { versionsOf, type Version } from './versions';
import type { Text } from '../i18n';
import { AXIS_ORDER, KEY_ORDER, axisValue, usualGem, valueRank, type AxisValue } from './axes';
import type { DeviceId } from './devices';

export interface Variant {
  key: string; // axis values joined with '.', e.g. 'morado-verde.single' or 'rojo.square' (the URL hash)
  axes: Record<string, string>;
  usual: boolean; // it has its colour's usual gem, or none to choose
  file: string;
  bytes: number;
  release: string; // GitHub release tag that holds this file's newest copy
  video?: string; // preview video (XYZ)
  live?: string; // live player URL (Kraken: /live/play.html?design=…&theme=…&cam=…[&screen=…])
  poster: string;
  clip?: string; // a full-colour design's recording
  thumb?: string; // a breed's small picture, for its button
  og?: string; // social-preview image (JPEG), on a design's featured file
  seconds?: number;
  fps?: number; // a GIF's frames a second, when they aren't 25
  versions: Version[]; // oldest first; the last one is the file itself
  fresh: number; // when it was added or reworked: the release's major.minor as one number (a fix, vX.Y.Z, isn't news)
}

type Field = 'fieldClock' | 'fieldDate' | 'fieldCpu' | 'fieldGpu' | 'fieldNames' | 'fieldRam' | 'fieldNet' | 'fieldSpectrum';

interface DesignDef {
  id: string;
  device: DeviceId;
  group?: string;
  name: Text;
  blurb: Text;
  fields?: Field[]; // live data the screen's app fills in (XYZ)
  values?: Record<string, Record<string, AxisValue>>; // this design's own axis value labels/swatches
  featured?: string; // variant key or colour to show first (default: the first variant)
  wasFull?: boolean; // its page used to hold only the full-screen version: old links that name just a colour mean that one
  blurbFull?: Text; // a design for CAM's numbers with a full-screen layout: how that version looks (home-page card)
  featuredFull?: string; // the colour its full-screen card opens on
  scene?: boolean; // a full-colour design: its own colours, round screens only so far
}

export interface Design extends DesignDef {
  variants: Variant[];
  featured: Variant;
  axes: string[]; // axes with more than one value: one selector each
  cam: boolean; // comes in NZXT CAM layouts
}

interface ManifestFile {
  device: string;
  design: string;
  axes: Record<string, string>;
  file: string;
  bytes: number;
  sha256: string;
  release: string;
  video?: string;
  live?: string;
  poster: string;
  clip?: string;
  thumb?: string;
  og?: string;
  seconds?: number;
  fps?: number; // a GIF's frames a second, when they aren't 25
  history?: (Version & { sha256: string })[]; // copies in earlier releases, oldest first
}

export interface CamItem {
  text?: string; x?: number; y?: number; size?: number; weight?: number; tracking?: number; align?: string; sup?: string;
  line?: number[]; width?: number;
}
export const CAM_LAYOUTS = manifest.cam as Record<string, { name: string; mock: CamItem[] }>;

const ALL: Field[] = ['fieldClock', 'fieldDate', 'fieldCpu', 'fieldGpu', 'fieldNames', 'fieldRam', 'fieldNet'];
const FEATURED = featured as Record<string, Record<string, string>>;
const k = (id: string, group: string, en: [string, string], es: [string, string], wasFull?: boolean): DesignDef =>
  ({ id, device: 'kraken', group, featured: FEATURED.kraken?.[id], name: { en: en[0], es: es[0] }, blurb: { en: en[1], es: es[1] }, wasFull });

// a full-colour design (aio-coolers/scenes/): its main colour, then name, how it looks full screen and with CAM's numbers
const s = (id: string, colour: string, en: [string, string, string], es: [string, string, string]): DesignDef =>
  ({ id, device: 'kraken', group: 'temp', scene: true, name: { en: en[0], es: es[0] }, blurbFull: { en: en[1], es: es[1] }, blurb: { en: en[2], es: es[2] },
    values: { colour: { original: { label: { en: 'Full colour', es: 'A todo color' }, swatches: [colour, '#ffffff'] } } } });

// the same for the cats and dogs (scenes/gatos.js, perros.js), which come in breeds: main colour, name in English and Spanish
const pets = (id: string, en: [string, string, string], es: [string, string, string], breeds: Record<string, [string, string, string]>): DesignDef =>
  ({ ...s(id, '', en, es), values: { breed: Object.fromEntries(Object.entries(breeds).map(([b, [c, x, y]]) => [b, { label: { en: x, es: y }, swatches: [c, '#ffffff'] }])) } });

// and for the ones in several finishes (scenes with axis 'colour'): [dot's colours, name in English and Spanish]; the first one is shown
const hues = (id: string, en: [string, string, string], es: [string, string, string], colours: Record<string, [string, string, string, string]>): DesignDef =>
  ({ ...s(id, '', en, es), featured: Object.keys(colours)[0], values: { colour: Object.fromEntries(Object.entries(colours).map(([c, [a, b, x, y]]) => [c, { label: { en: x, es: y }, swatches: [a, b] }])) } });

const DEFS: DesignDef[] = [
  // ── AIO coolers (device 'kraken'), full colour ──
  pets('gatos', ['Cats', 'Eight cats that look around, blink slowly and twitch their ears, from an orange tabby to a white Persian.', 'Pick your cat: it peeks out of a cardboard box that carries the temperatures, its tail hanging out.'],
    ['Gatos', 'Ocho gatos que miran a los lados, parpadean lento y mueven las orejas, del naranja atigrado al persa blanco.', 'Elige tu gato: asoma de una caja de cartón que lleva las temperaturas, con la cola colgando.'],
    { naranja: ['#e07a1c', 'Orange tabby', 'Naranja atigrado'], negro: ['#3a3a44', 'Black', 'Negro'], siames: ['#5aa8f0', 'Siamese', 'Siamés'], esmoquin: ['#8fd05a', 'Tuxedo', 'Esmoquin'], calico: ['#e0912c', 'Calico', 'Calicó'], gris: ['#7f93ad', 'British blue', 'Británico azul'], persa: ['#efe6d8', 'White Persian', 'Persa blanco'], atigrado: ['#9a9488', 'Grey tabby', 'Gris atigrado'] }),
  pets('perros', ['Dogs', 'Eight dogs that pant, tilt their heads and blink, from a Shiba Inu to a poodle.', 'Pick your dog: it leans on a wooden fence that carries the temperatures.'],
    ['Perros', 'Ocho perros que jadean, ladean la cabeza y parpadean, del shiba inu al caniche.', 'Elige tu perro: se apoya en una valla de madera que lleva las temperaturas.'],
    { shiba: ['#e08a2c', 'Shiba Inu', 'Shiba inu'], husky: ['#6fb6e8', 'Siberian Husky', 'Husky siberiano'], golden: ['#d9a84e', 'Golden Retriever', 'Golden retriever'], corgi: ['#e0832c', 'Corgi', 'Corgi'], beagle: ['#b8642c', 'Beagle', 'Beagle'], pug: ['#d8b88c', 'Pug', 'Pug'], dalmata: ['#e8e4de', 'Dalmatian', 'Dálmata'], caniche: ['#c98a54', 'Poodle', 'Caniche'] }),
  s('tren', '#ef7d62', ['Last Train', 'A seaside station after the rain: the train comes in, opens its doors on the wet platform and leaves.', 'The temperatures float in the evening sky over a seaside station, where the last train stops and leaves.'],
    ['Último tren', 'Una estación junto al mar después de la lluvia: el tren llega, abre las puertas sobre el andén mojado y se va.', 'Las temperaturas flotan en el cielo del atardecer sobre una estación junto al mar, donde para y se va el último tren.']),
  s('singularidad', '#ff9a3c', ['Black Hole', 'A black hole bends the light of the burning disk that turns around it.', 'A black hole seen from above: the temperatures sit in its shadow, with the burning disk around them.'],
    ['Agujero negro', 'Un agujero negro curva la luz del disco ardiente que gira a su alrededor.', 'Un agujero negro visto desde arriba: las temperaturas quedan en su sombra, rodeadas por el disco ardiente.']),
  hues('dragon', ['Celestial Dragon', 'A sculpted dragon coils round the earth above a skeleton movement: every scale and fang is its own piece, and a tourbillon, a cut gem and the wheels turn slowly.', 'The dragon curls round the temperatures, its head above them and the earth held in the curve of its tail.'],
    ['Dragón celestial', 'Un dragón esculpido se enrosca en la Tierra sobre un movimiento calado: cada escama y colmillo es una pieza, y giran despacio un tourbillon, una gema tallada y los engranajes.', 'El dragón rodea las temperaturas, con la cabeza sobre ellas y la Tierra en la curva de la cola.'],
    { rojo: ['#c8102a', '#f2c08a', 'Red and gold', 'Rojo y oro'], jade: ['#12984a', '#f2c08a', 'Green with a red crest', 'Verde con cresta roja'], azul: ['#1f49d8', '#f2c08a', 'Blue and gold', 'Azul y oro'], oro: ['#dca73a', '#fff0c8', 'Gold', 'Oro'], negro: ['#1b1c21', '#cfd4de', 'Black and steel', 'Negro y acero'] }),
  hues('tourbillon', ['Grand Tourbillon', 'Haute horlogerie in 3D: a three-axis tourbillon, an enamel globe, a faceted gem and a ruby planet orbit over a starry dial.', 'A tourbillon, a globe, a gem and a ruby planet orbit around the temperatures over a starry dial.'],
    ['Gran tourbillon', 'Alta relojería en 3D: un tourbillon de tres ejes, un globo esmaltado, una gema facetada y un planeta de rubí orbitan sobre un dial estrellado.', 'Un tourbillon, un globo, una gema y un planeta de rubí orbitan alrededor de las temperaturas sobre un dial estrellado.'],
    { original: ['#e0905a', '#ffffff', 'Gold', 'Dorado'], plata: ['#b9c0cc', '#ffffff', 'Silver', 'Plateado'] }),
  s('koi', '#2f8f86', ['Koi Pond', 'Three koi circle a clear pond, under ripples, lily pads and drifting petals.', 'Three koi swim around the temperatures in a clear pond, among lily pads and ripples.'],
    ['Estanque koi', 'Tres koi dan vueltas en un estanque claro, entre ondas, lirios y pétalos.', 'Tres koi nadan alrededor de las temperaturas en un estanque claro, entre lirios y ondas.']),
  s('eclipse', '#35b0b8', ['Eclipse Eye', 'The whole screen is an eye: its pupil is an eclipse, and when it wakes its petals open and turn.', 'The eye’s pupil grows into an eclipse that holds the temperatures, crowned by petals and moon phases.'],
    ['Ojo eclipse', 'Toda la pantalla es un ojo: su pupila es un eclipse y, al despertar, sus pétalos se abren y giran.', 'La pupila del ojo crece hasta ser un eclipse que guarda las temperaturas, con pétalos y fases lunares alrededor.']),
  s('ola', '#d8452c', ['Great Wave', 'A woodblock print that moves: the wave swells, a boat rides it and petals cross a red sun.', 'A moving woodblock print, with the crest above the temperatures and the boat below.'],
    ['La gran ola', 'Un grabado japonés que se mueve: la ola crece, un bote la monta y los pétalos cruzan un sol rojo.', 'Un grabado japonés en movimiento, con la cresta sobre las temperaturas y el bote debajo.']),
  s('pixel', '#f58a6c', ['Pixel Adventure', 'A 16-bit walk at dusk: a hero collects coins and a slime hops behind.', 'A 16-bit walk at night, with the temperatures over a dark forest and a castle above.'],
    ['Aventura pixel', 'Un paseo de 16 bits al atardecer: un héroe recoge monedas y un slime lo sigue a saltos.', 'Un paseo nocturno de 16 bits, con las temperaturas sobre un bosque oscuro y un castillo arriba.']),
  s('bloques', '#3fc19a', ['Block Island', 'A toy-block island in the sky that turns through a whole day, from sunrise to moonlight.', 'A toy-block island turns through a whole day under the temperatures.'],
    ['Isla de bloques', 'Una isla de bloques de juguete en el cielo que gira un día entero, del amanecer a la luna.', 'Una isla de bloques de juguete gira un día entero debajo de las temperaturas.']),
  s('kitsune', '#5fb8ff', ['Kitsune Mask', 'A lacquered fox mask wakes up among blue foxfires, in front of a torii gate.', 'A fox mask watches over the temperatures, framed by a torii gate and blue foxfires.'],
    ['Máscara kitsune', 'Una máscara de zorro lacada despierta entre fuegos fatuos azules, frente a un torii.', 'Una máscara de zorro vigila las temperaturas, enmarcadas por un torii y fuegos fatuos azules.']),
  s('vinilo', '#e8762c', ['Vinyl', 'A record spinning at a true 33⅓ rpm, with light playing on its grooves.', 'The temperatures sit on a spinning record with a black label, its arm on the outer groove.'],
    ['Vinilo', 'Un disco que gira a 33⅓ rpm de verdad, con la luz jugando en sus surcos.', 'Las temperaturas sobre un disco que gira, de etiqueta negra y con el brazo en el surco exterior.']),
  s('futbol', '#3fae4a', ['Match Night', 'A football spins under the floodlights, in front of a full stand and falling confetti.', 'The temperatures hang over the crowd, with the ball spinning on the grass below.'],
    ['Noche de partido', 'Un balón gira bajo los reflectores, frente a una tribuna llena y confeti cayendo.', 'Las temperaturas sobre la tribuna, con el balón girando en el césped.']),
  s('basquet', '#ef7a22', ['Swish', 'The hoop seen from above: two shots drop clean through the net.', 'The temperatures float inside the hoop, seen from above, while shots drop through it.'],
    ['Canasta limpia', 'El aro visto desde arriba: dos tiros entran limpios por la red.', 'Las temperaturas flotan dentro del aro, visto desde arriba, mientras entran los tiros.']),
  s('fogata', '#ff8a2a', ['Campfire', 'Flames, embers and sparks among the pines.', 'A campfire under the moon, its sparks rising behind the temperatures.'],
    ['Fogata', 'Llamas, brasas y chispas entre los pinos.', 'Una fogata bajo la luna, con las chispas subiendo detrás de las temperaturas.']),
  s('ventana', '#e2565c', ['Rainy Window', 'Drops run down the glass in front of a city out of focus.', 'Rain on the glass and blurred city lights around the temperatures.'],
    ['Lluvia en la ventana', 'Gotas que resbalan por el vidrio frente a una ciudad desenfocada.', 'Lluvia en el vidrio y luces borrosas de ciudad alrededor de las temperaturas.']),
  s('nieve', '#6f8fe0', ['Snow Globe', 'A cabin with lit windows inside a glass globe, with snow falling.', 'The temperatures float in the night sky of a snow globe, over a small village.'],
    ['Bola de nieve', 'Una cabaña con luz en las ventanas dentro de una esfera de cristal, con nieve cayendo.', 'Las temperaturas flotan en el cielo nocturno de una bola de nieve, sobre un pueblito.']),
  s('cafe', '#b5713a', ['Latte Swirl', 'Milk folding into a cup of coffee, seen from above.', 'The temperatures on black coffee, with the milk circling the edge of the cup.'],
    ['Café con leche', 'Leche mezclándose en una taza de café, vista desde arriba.', 'Las temperaturas sobre café negro, con la leche girando por la orilla de la taza.']),
  s('rueda', '#c9793a', ['Sport Wheel', 'An alloy wheel launches and brakes until its disc glows red-hot.', 'The temperatures on an alloy wheel whose brake disc glows as it slows down.'],
    ['Rueda deportiva', 'Un aro de aleación acelera y frena hasta poner el disco al rojo vivo.', 'Las temperaturas sobre un aro de aleación cuyo disco se pone al rojo vivo al frenar.']),
  s('circulo', '#f0b44a', ['Summoning Circle', 'Rings of an invented script turn against each other over dark stone.', 'Rings of an invented script turn around the temperatures.'],
    ['Círculo de invocación', 'Anillos de un alfabeto inventado giran en sentidos opuestos sobre piedra oscura.', 'Anillos de un alfabeto inventado giran alrededor de las temperaturas.']),
  s('arcade', '#c86bff', ['Star Reef', 'A pixel shoot-’em-up among space jellyfish, mantas and nautiluses.', 'A pixel shoot-’em-up with the fleet above the temperatures and your ship below.'],
    ['Arrecife estelar', 'Un juego de naves en píxeles entre medusas, mantas y nautilos espaciales.', 'Un juego de naves en píxeles, con la flota sobre las temperaturas y tu nave debajo.']),
  s('reloj', '#5f93ff', ['Mechanical Watch', 'A watch movement at work: balance wheel, blue hairspring and gears that mesh for real.', 'A watch movement, with its winding wheels above the temperatures and the balance beating below.'],
    ['Reloj mecánico', 'La máquina de un reloj en marcha: volante, espiral azul y engranajes que encajan de verdad.', 'La máquina de un reloj, con las ruedas de cuerda sobre las temperaturas y el volante latiendo debajo.']),

  // ── AIO coolers, neon: each in 19 colours ──
  // these four were two designs each (jarvis and jarvis-temp); the renderer and the file names still say so
  k('jarvis', 'temp', ['J.A.R.V.I.S.', 'Holographic AI interface: counter-rotating rings and a radar sweep around a dark centre for CAM’s temperatures.'],
    ['J.A.R.V.I.S.', 'Interfaz holográfica de IA: anillos que giran en sentidos opuestos y un barrido de radar alrededor de un centro oscuro para las temperaturas de CAM.'], true),
  k('reactor', 'temp', ['Reactor', 'The reactor’s containment ring framing the temperatures, with its core beside them.'],
    ['Reactor', 'El anillo de contención del reactor enmarcando las temperaturas, con su núcleo al lado.'], true),
  k('turbina', 'temp', ['Turbine', 'The turbine above, its holographic base below, the temperatures in between.'],
    ['Turbina', 'La turbina arriba, su base holográfica abajo y las temperaturas en medio.'], true),
  k('retina', 'full', ['Retina Scan', 'A biometric eye scan: a living iris, a sweeping scan line and a progress readout.'],
    ['Escáner de retina', 'Un escaneo biométrico del ojo: un iris vivo, una línea de escaneo y un indicador de progreso.']),
  k('tunel', 'temp', ['Hyperspace', 'The hyperspace corridor with a calm area for the temperatures.'],
    ['Hiperespacio', 'El corredor del hiperespacio con una zona tranquila para las temperaturas.'], true),
  k('medidores', 'temp', ['Gauges', 'A thermal monitor: segmented load bar, side gauges and a performance profile.'],
    ['Medidores', 'Un monitor térmico: barra de carga segmentada, medidores laterales y perfil de rendimiento.']),
  k('dividida', 'temp', ['Dual Core', 'A split face: hex cells drifting up on one side, a dot grid falling on the other.'],
    ['Núcleo dual', 'Una cara dividida: celdas hexagonales subiendo de un lado y una cuadrícula de puntos cayendo del otro.']),
  k('orbita', 'temp', ['Orbit', 'A planet’s glowing horizon with a satellite crossing the sky.'],
    ['Órbita', 'El horizonte brillante de un planeta con un satélite cruzando el cielo.']),
  k('monitor', 'temp', ['Signal Monitor', 'An equaliser above the temperatures, a load graph below.'],
    ['Monitor de señal', 'Un ecualizador sobre las temperaturas y una gráfica de carga debajo.']),
  k('synthwave', 'temp', ['Synthwave', 'A retro sunset over neon mountains and a scrolling grid.'],
    ['Synthwave', 'Un atardecer retro sobre montañas neón y una cuadrícula en movimiento.']),
  k('terminal', 'temp', ['Terminal', 'A shell session typing commands to your cooler.'],
    ['Terminal', 'Una sesión de terminal escribiéndole comandos a tu enfriador.']),
  k('codigo', 'temp', ['Code', 'A code editor typing the program that reads your sensors.'],
    ['Código', 'Un editor de código escribiendo el programa que lee tus sensores.']),
  k('lluvia', 'temp', ['Digital Rain', 'Columns of glyphs raining down around the temperatures.'],
    ['Lluvia digital', 'Columnas de caracteres cayendo alrededor de las temperaturas.']),
  k('git', 'temp', ['Git Graph', 'A commit log above the temperatures and a branching history graph below.'],
    ['Git', 'Un log de commits sobre las temperaturas y un grafo de ramas debajo.']),
  k('chip', 'temp', ['Chip', 'The temperatures sit on a processor die, with signals running along its pins.'],
    ['Chip', 'Las temperaturas sobre el chip de un procesador, con señales corriendo por sus pines.']),

  // ── XYZ VIEW PRO MSD901 ──
  { id: 'jarvis', device: 'xyz', name: { en: 'J.A.R.V.I.S.', es: 'J.A.R.V.I.S.' },
    blurb: { en: 'The holographic AI interface across the strip: CPU and GPU gauges, a central core with the clock, and an audio spectrum that reacts to sound.',
             es: 'La interfaz holográfica de IA a lo largo de la pantalla: medidores de CPU y GPU, un núcleo central con la hora y un espectro de audio que reacciona al sonido.' },
    fields: [...ALL, 'fieldSpectrum'] },
  { id: 'cosmos', device: 'xyz', name: { en: 'Cosmos', es: 'Cosmos' },
    blurb: { en: 'A solar system across the screen: the blazing edge of a star, an ocean world with clouds, city lights and a moon in orbit, a ringed gas giant and a cratered moon. Each readout is tied to a world.',
             es: 'Un sistema solar a lo largo de la pantalla: el borde de una estrella, un planeta oceánico con nubes, luces de ciudades y una luna en órbita, un gigante gaseoso con anillos y una luna con cráteres. Cada dato está ligado a un mundo.' },
    fields: ALL, values: { colour: { cosmos: { label: { en: 'Deep space', es: 'Espacio profundo' }, swatches: ['#0b1030', '#78c8ff', '#ffb46a'] } } } },
  { id: 'tapedeck', device: 'xyz', name: { en: 'Tape Deck', es: 'Tape Deck' },
    blurb: { en: 'A stereo cassette deck: brushed graphite, a cassette turning behind smoked glass with your CPU and GPU written on its label, and a fluorescent display with the clock, a live audio spectrum and level meters. Stood up, it becomes a stack of mini hi-fi components.',
             es: 'Una casetera estéreo: grafito cepillado, un casete girando tras el vidrio ahumado con tu CPU y GPU escritas en la etiqueta, y una pantalla fluorescente con la hora, un espectro de audio en vivo y medidores de nivel. En vertical se convierte en una torre de componentes de mini hi-fi.' },
    fields: [...ALL, 'fieldSpectrum'], values: { colour: { tapedeck: { label: { en: 'Graphite + VFD', es: 'Grafito + VFD' }, swatches: ['#2e2f33', '#54f0d6', '#ffb246'] } } } },
  { id: 'deepsea', device: 'xyz', name: { en: 'Deep Sea', es: 'Deep Sea' },
    blurb: { en: 'The deep ocean: glowing jellyfish pulsing through the light shafts and an anglerfish with its lure. Each readout is a research tag on a specimen, and a sonar holds the clock.',
             es: 'El océano profundo: medusas luminosas pulsando entre los rayos de luz y un pez abisal con su señuelo. Cada dato es una etiqueta de investigación sobre un espécimen, y un sonar contiene la hora.' },
    fields: ALL, values: { colour: { deepsea: { label: { en: 'Bioluminescent', es: 'Bioluminiscente' }, swatches: ['#03182e', '#ff6ecd', '#5ae1ff', '#ffc068'] } } } },
  { id: 'departures', device: 'xyz', name: { en: 'Departures', es: 'Departures' },
    blurb: { en: 'An airport split-flap board where the services are your hardware: CPU, GPU, RAM and NET, with their load, temperature, status and gate. Your numbers land on their own flaps, and the statuses flip letter by letter.',
             es: 'Un tablero de aeropuerto de paletas donde los servicios son tu hardware: CPU, GPU, RAM y NET, con su carga, temperatura, estado y puerta. Tus números caen cada uno en su paleta y los estados cambian letra por letra.' },
    fields: ALL, values: { colour: { departures: { label: { en: 'Split-flap', es: 'Paletas' }, swatches: ['#1f1f22', '#ffc62e', '#7ae884'] } } } },
  { id: 'cockpit', device: 'xyz', name: { en: 'Cockpit', es: 'Cockpit' },
    blurb: { en: 'A glass cockpit: your CPU and GPU as engines on the EICAS, an artificial horizon that banks and pitches, and a navigation display with the clock and your network as the datalink.',
             es: 'Una cabina de cristal: tu CPU y GPU como motores en el EICAS, un horizonte artificial que se inclina y cabecea, y una pantalla de navegación con la hora y tu red como enlace de datos.' },
    fields: ALL, values: { colour: { cockpit: { label: { en: 'Glass cockpit', es: 'Cabina de cristal' }, swatches: ['#2e343c', '#2470ce', '#48e670', '#ec60de'] } } } },
  { id: 'aurora', device: 'xyz', name: { en: 'Aurora HUD', es: 'Aurora HUD' },
    blurb: { en: 'Four glass panels for the clock, CPU, GPU and RAM + network, over a drifting aurora. Stood up, the panels stack down the screen.',
             es: 'Cuatro paneles de vidrio para la hora, CPU, GPU y RAM + red, sobre una aurora en movimiento. En vertical, los paneles se apilan a lo alto de la pantalla.' },
    fields: ALL,
    values: { colour: {
      original: { label: { en: 'Original', es: 'Original' }, swatches: ['#2ee6ff', '#b278ff', '#40f5b0'] },
      neon: { label: { en: 'Neon', es: 'Neón' }, swatches: ['#39ff14', '#9400ff'] },
    } } },
  { id: 'broadsheet', device: 'xyz', name: { en: 'Broadsheet', es: 'Broadsheet' },
    blurb: { en: 'A light theme: a newspaper front page with huge numbers and a scrolling news ticker. Stood up, it becomes a full front page: masthead, the clock as the lead figure, the four desks down the page and an index box.',
             es: 'Un tema claro: la portada de un periódico con números enormes y una cinta de noticias. En vertical se convierte en una portada completa: la cabecera, la hora como figura principal, las cuatro secciones a lo largo de la página y un índice.' },
    fields: ALL, values: { colour: { broadsheet: { label: { en: 'Newsprint', es: 'Papel periódico' }, swatches: ['#f2ead8', '#c8102e'] } } } },
  { id: 'copperline', device: 'xyz', name: { en: 'Copperline', es: 'Copperline' },
    blurb: { en: 'A circuit board: the clock on an LCD module, CPU and GPU as chips, data pulses running along the traces. Stood up, it becomes a tall board, with the RAM on an SO-DIMM and the data bus climbing the edge.',
             es: 'Una placa de circuito: la hora en un módulo LCD, CPU y GPU como chips y pulsos de datos corriendo por las pistas. En vertical se convierte en una placa alta, con la RAM en un SO-DIMM y el bus de datos subiendo por el borde.' },
    fields: ALL, values: { colour: { copperline: { label: { en: 'Circuit board', es: 'Placa de circuito' }, swatches: ['#1f6f3f', '#d9822b'] } } } },
  { id: 'lowtide', device: 'xyz', name: { en: 'Lowtide', es: 'Lowtide' },
    blurb: { en: 'A moonlit sea with a lighthouse: the readouts float in the sky and the bars rest on the horizon. Stood up, it becomes a tall night scene: the clock under the moon, the readouts in the sky, a lighthouse on a cliff and the moon’s path on the water.',
             es: 'Un mar a la luz de la luna con un faro: los datos flotan en el cielo y las barras descansan en el horizonte. En vertical se convierte en una escena nocturna alta: la hora bajo la luna, los datos en el cielo, un faro sobre un acantilado y el reflejo de la luna en el agua.' },
    fields: ALL.filter((f) => f !== 'fieldNames'), values: { colour: { lowtide: { label: { en: 'Moonlight', es: 'Luz de luna' }, swatches: ['#1b2a4a', '#e8e4d0'] } } } },
  { id: 'walnut', device: 'xyz', name: { en: 'Walnut', es: 'Walnut' },
    blurb: { en: 'A 70s hi-fi receiver: walnut sides, a teal VFD clock and amber tuning dials. Stood up, it becomes an upright receiver with amber meters, an FM / AM dial whose pointer hunts for stations, knobs, selector keys and a speaker grille.',
             es: 'Un receptor hi-fi de los 70: laterales de nogal, un reloj VFD verde azulado y diales ámbar. En vertical se convierte en un receptor de pie con medidores ámbar, un dial FM / AM cuya aguja busca estaciones, perillas, teclas de selección y la rejilla del parlante.' },
    fields: ALL, values: { colour: { walnut: { label: { en: 'Walnut', es: 'Nogal' }, swatches: ['#6b3e1f', '#3fe0d0', '#ffb000'] } } } },
];

const FILES = (manifest.files as ManifestFile[]);

function freshness(f: ManifestFile): number {
  const tags = [...(f.history ?? []), f].map((v) => v.release.slice(1).split('.').map(Number));
  const news = tags.filter(([, , patch]) => !patch);
  return Math.max(...(news.length ? news : tags).map(([major, minor]) => major * 1000 + minor));
}

function build(def: DesignDef): Design {
  const files = FILES.filter((f) => f.device === def.device && f.design === def.id);
  const present = AXIS_ORDER.filter((a) => files.some((f) => a in f.axes));
  const keyed = KEY_ORDER.filter((a) => present.includes(a));
  const rank = (f: ManifestFile) => keyed.map((a) => (a === 'gem' && usualGem(f) ? -1 : valueRank(a, f.axes[a] ?? '')));   // a colour's usual gem first
  // a square version has a single layout, and the round ones keep the keys they had before square ones existed
  // ... and so do those with their colour's usual gem
  const key = (f: ManifestFile) => { const { screen, ...axes } = f.axes; return (screen && screen !== 'round' ? [axes.colour, screen] : keyed.filter((a) => a !== 'screen' && (a !== 'gem' || !usualGem(f))).map((a) => axes[a])).join('.'); };
  files.sort((a, b) => {
    const ra = rank(a), rb = rank(b);
    for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return ra[i] - rb[i];
    return 0;
  });
  const variants: Variant[] = files.map((f) => ({
    key: key(f), usual: usualGem(f),
    axes: f.axes, file: f.file, bytes: f.bytes, release: f.release, video: f.video, live: f.live, poster: f.poster,
    clip: f.clip, thumb: f.thumb, og: f.og, seconds: f.seconds, fps: f.fps, versions: versionsOf(f), fresh: freshness(f),
  }));
  const axes = present.filter((a) => new Set(files.map((f) => f.axes[a])).size > 1);
  const featured = variants.find((v) => v.key === def.featured) ?? variants.find((v) => v.axes.colour === def.featured) ?? variants[0];
  return { ...def, variants, featured, axes, cam: present.includes('layout') };
}

// the full-screen versions of designs made for CAM's numbers, as their home-page cards and pages describe them
const FULL_BLURB: Record<string, [string, string]> = {
  jarvis: ['Holographic AI interface: counter-rotating rings, a radar sweep and voice bars around the core.', 'Interfaz holográfica de IA: anillos que giran en sentidos opuestos, un barrido de radar y barras de voz alrededor del núcleo.'],
  reactor: ['A plasma core pulsing inside a ring of containment cells, with particles in orbit.', 'Un núcleo de plasma que pulsa dentro de un anillo de celdas de contención, con partículas en órbita.'],
  turbina: ['A spinning turbine projected as a hologram, with rotor and airflow readouts.', 'Una turbina girando proyectada como holograma, con lecturas de rotor y flujo de aire.'],
  tunel: ['A hexagonal corridor rushing toward you, endlessly.', 'Un corredor hexagonal que viene hacia ti sin parar.'],
  synthwave: ['A big retro sun setting behind neon mountains over a scrolling grid.', 'Un gran sol retro poniéndose tras montañas neón sobre una cuadrícula en movimiento.'],
  orbita: ['A planet’s glowing horizon and a moon arcing across a starry sky.', 'El horizonte brillante de un planeta y una luna cruzando un cielo estrellado.'],
  dividida: ['A split face, hex cells on one side and a dot grid on the other, with a glowing core in the middle.', 'Una cara dividida, celdas hexagonales de un lado y puntos del otro, con un núcleo brillante en el centro.'],
  monitor: ['A tall equaliser across the screen, with a scrolling load graph below.', 'Un ecualizador alto a lo ancho de la pantalla, con una gráfica de carga debajo.'],
  terminal: ['A terminal window typing commands to your cooler.', 'Una ventana de terminal escribiéndole comandos a tu enfriador.'],
  lluvia: ['Columns of glyphs raining down across the whole screen.', 'Columnas de caracteres cayendo por toda la pantalla.'],
  git: ['A commit log scrolling above a branching history graph.', 'Un log de commits avanzando sobre un grafo de ramas.'],
  chip: ['A processor with signals racing along its traces from every side to its glowing cores.', 'Un procesador con señales corriendo por sus pistas desde todos lados hasta sus núcleos encendidos.'],
};
for (const d of DEFS) if (d.device === 'kraken' && FULL_BLURB[d.id]) {
  d.blurbFull = { en: FULL_BLURB[d.id][0], es: FULL_BLURB[d.id][1] };
  d.featuredFull = FEATURED.krakenFull?.[d.id];
}

// the coolers' own order mixes the two families, so the first rows show how different they are; the rest follow as listed
const FIRST = ['dragon', 'gatos', 'jarvis', 'tren', 'perros', 'singularidad', 'tourbillon', 'synthwave', 'koi', 'eclipse', 'ola', 'reactor', 'pixel', 'bloques', 'kitsune', 'vinilo',
  'orbita', 'futbol', 'basquet', 'fogata', 'dividida', 'ventana', 'nieve', 'lluvia', 'cafe', 'rueda', 'tunel', 'circulo', 'arcade', 'turbina', 'reloj'];
const place = (d: DesignDef) => (d.device === 'kraken' && FIRST.includes(d.id) ? FIRST.indexOf(d.id) : FIRST.length);
DEFS.sort((a, b) => place(a) - place(b));

export const DESIGNS: Design[] = DEFS.map(build).filter((d) => d.variants.length > 0);

export const designsOf = (device: DeviceId, group?: string) =>
  DESIGNS.filter((d) => d.device === device && (group === undefined || d.group === group));

/** The screen a variant is for: 'round' unless it says otherwise (only Kraken designs with square versions do). */
export const screenOf = (v: Variant): string => v.axes.screen ?? 'round';

/** The variant a design shows in one CAM layout ('full') on a round screen: its full-screen colour, else its featured colour. */
export function layoutVariant(design: Design, layout: string): Variant | undefined {
  const pool = design.variants.filter((v) => v.axes.layout === layout && screenOf(v) === 'round');
  return pool.find((v) => v.axes.colour === design.featuredFull) ?? pool.find((v) => v.axes.colour === design.featured.axes.colour) ?? pool[0];
}

/** A design's variant in one orientation, in its featured colour (XYZ). */
export const orientationVariant = (design: Design, orientation: string): Variant | undefined => {
  const pool = design.variants.filter((v) => v.axes.orientation === orientation);
  return pool.find((v) => v.axes.colour === design.featured.axes.colour) ?? pool[0];
};

/** The distinct values of one axis, in order, with labels (for cards and selectors). */
export function valuesOf(design: Design, axis: string): { value: string; info: AxisValue }[] {
  const seen: string[] = [];
  for (const v of design.variants) if (v.axes[axis] !== undefined && !seen.includes(v.axes[axis])) seen.push(v.axes[axis]);
  return seen.map((value) => ({ value, info: axisValue(axis, value, design.values) }));
}

/** How many files each release holds, earlier versions included (news.ts). */
export const filesIn = (release: string) => FILES.filter((f) => f.release === release || f.history?.some((h) => h.release === release)).length;

/** What a variant is, apart from its layout: its colour (and its gem, when it isn't the usual one), or its breed. */
export const lookOf = (design: Design, v: Variant): AxisValue => {
  const axis = v.axes.breed ? 'breed' : 'colour', look = axisValue(axis, v.axes[axis] ?? '', design.values);
  if (v.usual) return look;
  const gem = axisValue('gem', v.axes.gem), and = (l: 'en' | 'es') => `${look.label[l]} · ${gem.label[l]}`;
  return { label: { en: and('en'), es: and('es') }, swatches: [look.swatches?.[0] ?? '#888', gem.swatches![0]] };
};
