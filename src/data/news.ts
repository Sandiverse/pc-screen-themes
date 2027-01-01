// What's new, for people: one entry per thing worth telling, newest first. The number of files comes from the releases it
// names, and the pictures are variants that came in them ("<device>/<design>#<variant key>"; the build checks it). Best the
// ones without room for CAM's numbers, which look empty here.
// Add an entry when a release brings something new; a fix can join the entry it belongs to.
import type { Text } from '../i18n';

export interface News {
  date: string;
  title: Text;
  text: Text;
  releases?: string[];
  pictures?: string[];
  link?: { to: string; label: Text }; // address after the language
}

export const NEWS: News[] = [
  {
    date: '2027-01-01',
    title: { en: 'Choose the gem', es: 'Elige la gema' },
    text: {
      en: 'The black dragon now comes with a diamond, an emerald, a sapphire, an amethyst or a ruby too, and its eyes match the stone. The Grand Tourbillon, in gold or silver, also lets you change its gem. Pick it under the colour, on each design’s page.',
      es: 'El dragón negro ahora también viene con diamante, esmeralda, zafiro, amatista o rubí, y sus ojos combinan con la piedra. El Gran tourbillon, dorado o plateado, también te deja cambiar su gema. Se elige debajo del color, en la página de cada diseño.',
    },
    releases: ['v1.19.0'],
    pictures: ['kraken/dragon#negro.esmeralda.full', 'kraken/dragon#negro.zafiro.full', 'kraken/tourbillon#plata.amatista.full', 'kraken/dragon#negro.rubi.full', 'kraken/tourbillon#original.esmeralda.full'],
    link: { to: 'kraken/dragon/#negro.esmeralda.full', label: { en: 'See the black dragon', es: 'Ver el dragón negro' } },
  },
  {
    date: '2027-01-01',
    title: { en: 'A dragon, and a silver tourbillon', es: 'Un dragón y un tourbillon plateado' },
    text: {
      en: 'A dragon sculpted scale by scale coils round the earth above a skeleton movement with its own tourbillon. It comes in red, green, blue, gold and black, full screen and for CAM’s three modes. The Grand Tourbillon also comes in silver now, and both turn slower: one orbit takes 20 seconds instead of 8. If you use it, download it again. They are for round screens.',
      es: 'Un dragón esculpido escama por escama se enrosca en la Tierra sobre un movimiento calado con su propio tourbillon. Viene en rojo, verde, azul, oro y negro, a pantalla completa y para los tres modos de CAM. El Gran tourbillon ahora también viene en plateado, y los dos giran más despacio: una vuelta tarda 20 segundos en vez de 8. Si lo usas, descárgalo de nuevo. Son para pantallas redondas.',
    },
    releases: ['v1.18.0'],
    pictures: ['kraken/dragon#rojo.full', 'kraken/dragon#negro.full', 'kraken/tourbillon#plata.full', 'kraken/dragon#jade.full', 'kraken/dragon#oro.full'],
    link: { to: 'kraken/dragon/', label: { en: 'See the dragon', es: 'Ver el dragón' } },
  },
  {
    date: '2027-01-01',
    title: { en: 'Cats and dogs', es: 'Gatos y perros' },
    text: {
      en: 'Eight cats and eight dogs, drawn in 3D hair by hair. The cats look around and blink slowly; the dogs pant and tilt their heads. With temperatures, the cats peek out of a cardboard box and the dogs lean on a wooden fence. They are for round screens.',
      es: 'Ocho gatos y ocho perros, hechos en 3D pelo por pelo. Los gatos miran a los lados y parpadean lento; los perros jadean y ladean la cabeza. Con temperaturas, los gatos asoman de una caja de cartón y los perros se apoyan en una valla de madera. Son para pantallas redondas.',
    },
    releases: ['v1.17.0'],
    pictures: ['kraken/gatos#naranja.full', 'kraken/perros#shiba.full', 'kraken/gatos#siames.full', 'kraken/perros#husky.full', 'kraken/gatos#esmoquin.full'],
    link: { to: 'kraken/gatos/', label: { en: 'Choose yours', es: 'Elige el tuyo' } },
  },
  {
    date: '2027-01-01',
    title: { en: '20 designs in full colour', es: '20 diseños a todo color' },
    text: {
      en: 'Not everything has to be neon: a koi pond, a black hole, the last train, a tourbillon, a basketball hoop seen from above, pixel art… Each comes full screen and recomposed for CAM’s Dual, Single and Triple modes, so the temperatures have a place of their own. They are for round screens.',
      es: 'No todo tiene que ser neón: un estanque koi, un agujero negro, el último tren, un tourbillon, un aro de básquet visto desde arriba, pixel art… Cada uno viene a pantalla completa y recompuesto para los modos Dual, Single y Triple de CAM, para que las temperaturas tengan su propio lugar. Son para pantallas redondas.',
    },
    releases: ['v1.16.0'],
    pictures: ['kraken/eclipse#original.full', 'kraken/tren#original.full', 'kraken/tourbillon#original.full', 'kraken/singularidad#original.full', 'kraken/koi#original.full'],
    link: { to: '#kraken-full', label: { en: 'See them all', es: 'Verlos todos' } },
  },
  {
    date: '2026-12-30',
    title: { en: 'Loops without jumps', es: 'Animaciones sin saltos' },
    text: {
      en: 'The outer ring of almost every round design snapped back each time the animation started over. Now it flows, and so do Code, Retina Scan, Digital Rain, Git Graph, Terminal, Chip and the square Dual Core, where other things stopped or vanished at once. If you use one of them, download it again.',
      es: 'El aro exterior de casi todos los diseños redondos se devolvía de golpe cada vez que la animación volvía a empezar. Ahora fluye, igual que Código, Escáner de retina, Lluvia digital, Git, Terminal, Chip y el Núcleo dual cuadrado, donde otras cosas se frenaban o desaparecían de golpe. Si usas alguno, descárgalo de nuevo.',
    },
    releases: ['v1.15.1', 'v1.15.2'],
    pictures: ['kraken/reactor#morado-verde.full', 'kraken/lluvia#verde.full', 'kraken/retina#azul-cyan', 'kraken/chip#ambar.full', 'kraken/git#rosa-cyan.full'],
  },
  {
    date: '2026-12-29',
    title: { en: 'Square screens', es: 'Pantallas cuadradas' },
    text: {
      en: 'The 13 full-screen designs, redrawn for square LCDs in two sizes: the one Lian Li and Thermaltake use, and the small one of the Kraken from 2023 and the Kraken Plus from 2024.',
      es: 'Los 13 diseños de pantalla completa, redibujados para pantallas cuadradas de dos tamaños: la que usan Lian Li y Thermaltake, y la pequeña de los Kraken de 2023 y el Kraken Plus de 2024.',
    },
    releases: ['v1.15.0'],
    pictures: ['kraken/synthwave#azul-naranja.square', 'kraken/jarvis#morado-verde.square', 'kraken/terminal#verde.square', 'kraken/dividida#rosa-cyan.square', 'kraken/chip#blanco-cyan.mini'],
    link: { to: '#kraken-square', label: { en: 'See the square ones', es: 'Ver los cuadrados' } },
  },
  {
    date: '2026-12-27',
    title: { en: 'Likes and earlier versions', es: 'Me gusta y versiones anteriores' },
    text: {
      en: 'Every variant can be liked, designs can be sorted by popularity, and when a theme changes, its earlier versions can still be downloaded from the same button.',
      es: 'Cada variante tiene su «me gusta», los diseños se pueden ordenar por popularidad y, cuando un tema cambia, sus versiones anteriores se siguen descargando desde el mismo botón.',
    },
  },
  {
    date: '2026-12-26',
    title: { en: 'Full screen for eight more designs', es: 'Pantalla completa para ocho diseños más' },
    text: {
      en: 'Synthwave, Orbit, Dual Core, Signal Monitor, Terminal, Git Graph, Chip and Digital Rain now also fill the whole screen, without the dark band for temperatures. Dual Core also loops without a jump.',
      es: 'Synthwave, Órbita, Núcleo dual, Monitor de señal, Terminal, Git, Chip y Lluvia digital ahora también llenan toda la pantalla, sin la franja oscura para las temperaturas. Además, el loop de Núcleo dual ya no salta.',
    },
    releases: ['v1.14.0', 'v1.14.1'],
    pictures: ['kraken/orbita#morado-cyan.full', 'kraken/monitor#cyan.full', 'kraken/git#naranja.full', 'kraken/lluvia#rosa.full', 'kraken/synthwave#rosa-cyan.full'],
    link: { to: '#kraken-full', label: { en: 'See the full-screen ones', es: 'Ver los de pantalla completa' } },
  },
  {
    date: '2026-12-26',
    title: { en: '13 more colours', es: '13 colores más' },
    text: {
      en: 'Red, orange, amber, pink, blue, white and seven new pairs, for every cooler design in every CAM mode. Previews now play live, in the colour you choose.',
      es: 'Rojo, naranja, ámbar, rosa, azul, blanco y siete combinaciones nuevas, para todos los diseños de coolers en todos los modos de CAM. Y las vistas previas ahora se mueven en vivo, en el color que elijas.',
    },
    releases: ['v1.13.0'],
    pictures: ['kraken/reactor#azul-naranja.full', 'kraken/turbina#rojo-naranja.full', 'kraken/jarvis#rosa-cyan.full', 'kraken/retina#ambar', 'kraken/tunel#morado-rosa.full'],
  },
  {
    date: '2026-12-24',
    title: { en: 'Five new XYZ themes, and all of them upright', es: 'Cinco temas nuevos para la XYZ, y todos en vertical' },
    text: {
      en: 'Cosmos, Tape Deck, Deep Sea, Departures and Cockpit arrive, and every theme for the XYZ VIEW PRO MSD901 now has a vertical version, for the screen standing up.',
      es: 'Llegan Cosmos, Tape Deck, Deep Sea, Departures y Cockpit, y todos los temas de la XYZ VIEW PRO MSD901 tienen ahora una versión vertical, para la pantalla de pie.',
    },
    releases: ['v1.2.0', 'v1.3.0', 'v1.4.0', 'v1.5.0', 'v1.6.0', 'v1.7.0', 'v1.8.0', 'v1.9.0', 'v1.10.0', 'v1.11.0', 'v1.12.0'],
    pictures: ['xyz/cosmos#cosmos.horizontal', 'xyz/tapedeck#tapedeck.horizontal', 'xyz/deepsea#deepsea.horizontal', 'xyz/departures#departures.horizontal'],
    link: { to: '#xyz-vertical', label: { en: 'See the vertical ones', es: 'Ver los verticales' } },
  },
  {
    date: '2026-12-24',
    title: { en: 'The gallery opens', es: 'Abre la galería' },
    text: {
      en: 'The first designs for the NZXT Kraken Elite 360 and the XYZ VIEW PRO MSD901, with versions for CAM’s Dual, Single and Triple modes.',
      es: 'Los primeros diseños para el NZXT Kraken Elite 360 y la XYZ VIEW PRO MSD901, con versiones para los modos Dual, Single y Triple de CAM.',
    },
    releases: ['v1.0.0', 'v1.1.0'],
    pictures: ['kraken/jarvis#morado.full', 'kraken/reactor#verde.full', 'kraken/turbina#cyan.full', 'kraken/retina#verde', 'kraken/tunel#cyan.full'],
  },
];
