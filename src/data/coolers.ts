// One page per family of coolers, /<lang>/<id>/, for people who search for their own model. Each answers what is particular
// to it: which models, what screen, which files, which app, and its usual doubts. Only facts checked on the makers' pages
// (see screens.ts); what nobody has tried says so. Don't add a page that would only repeat another with a new name.
// In the texts: {all}, {colour} (the full-colour ones), {neon}, {full}, {temp} and {strips} are numbers of designs, and [words](address) is a link.
import type { Text } from '../i18n';
import type { ScreenId } from './screens';

export interface CoolerPage {
  id: string;
  name: string; // in lists of links
  models: RegExp; // which of MODELS (screens.ts) it covers
  screen: ScreenId; // the versions it shows
  hash: string; // the same designs on the home page, to choose a colour
  apps: string[]; // install/KrakenSteps.astro
  updated: string;
  title: Text; // for search engines: about 45 characters, the site's name follows
  heading: Text;
  description: Text;
  intro: Text;
  questions: { q: Text; a: Text }[];
}

export const COOLER_PAGES: CoolerPage[] = [
  {
    id: 'nzxt-kraken-elite', name: 'NZXT Kraken Elite', models: /Elite|Kraken Z|\(2026\)/, screen: 'round', hash: 'kraken-full', apps: ['cam'], updated: '2026-12-29',
    title: { en: 'Free GIFs for the NZXT Kraken Elite (640×640)', es: 'GIF gratis para NZXT Kraken Elite (640×640)' },
    heading: { en: 'GIFs for the NZXT Kraken Elite', es: 'GIF para NZXT Kraken Elite' },
    description: {
      en: 'Free animated GIFs for the NZXT Kraken Elite’s round 640×640 screen, full colour or neon, with or without room for CAM’s temperatures. They loop seamlessly.',
      es: 'GIF animados gratis para la pantalla redonda de 640×640 del NZXT Kraken Elite, a todo color o neón, con o sin espacio para las temperaturas de CAM. Con loop perfecto.',
    },
    intro: {
      en: '{all} animated designs made for the Kraken Elite’s round screen, at its own 640×640: {colour} in full colour and {neon} neon ones in 19 colours each. {temp} of them also come with room for the temperatures NZXT CAM draws on top.',
      es: '{all} diseños animados hechos para la pantalla redonda del Kraken Elite, a sus 640×640: {colour} a todo color y {neon} de neón, cada uno en 19 colores. {temp} vienen también con espacio para las temperaturas que NZXT CAM dibuja encima.',
    },
    questions: [
      { q: { en: 'Can I see my temperatures over the GIF?', es: '¿Puedo ver las temperaturas encima del GIF?' },
        a: { en: 'Yes. In CAM choose Dual, Single or Triple Infographic + GIF, and download the version with the same name: it keeps the place of CAM’s numbers dark. [See the designs with temperatures](#kraken-temp).',
             es: 'Sí. En CAM elige Dual, Single o Triple Infographic + GIF y descarga la versión con ese mismo nombre: deja oscuro el lugar donde CAM pone los números. [Ver los diseños con temperaturas](#kraken-temp).' } },
      { q: { en: 'Why does the GIF disappear when I close CAM?', es: '¿Por qué desaparece el GIF al cerrar CAM?' },
        a: { en: 'The Kraken needs CAM running to show it. Without the app, the screen goes back to the liquid temperature, and the GIF returns when CAM starts again.',
             es: 'El Kraken necesita que CAM esté abierto para mostrarlo. Sin la app, la pantalla vuelve a la temperatura del líquido, y el GIF regresa cuando CAM se abre de nuevo.' } },
      { q: { en: 'It shows at an angle. How do I straighten it?', es: 'Se ve torcido. ¿Cómo lo enderezo?' },
        a: { en: 'In CAM’s LCD Display panel, click Rotate Display and turn the preview until its tubes match yours. Round screens turn in 30-degree steps.',
             es: 'En el panel LCD Display de CAM, haz clic en Rotate Display y gira la vista previa hasta que los tubos coincidan con los tuyos. Las pantallas redondas giran de 30 en 30 grados.' } },
      { q: { en: 'Do they work on the Kraken Z or the 2026 Kraken Plus?', es: '¿Sirven para el Kraken Z o el Kraken Plus de 2026?' },
        a: { en: 'Both are round too, with smaller screens: 320×320 on the Kraken Z and 360×360 on the Kraken Plus 360 RGB from 2026. CAM should scale the GIF, but nobody has confirmed it to us yet.',
             es: 'También son redondos, con pantallas más pequeñas: 320×320 en el Kraken Z y 360×360 en el Kraken Plus 360 RGB de 2026. CAM debería ajustar el GIF, aunque nadie nos lo ha confirmado todavía.' } },
      { q: { en: 'Are the files too big for CAM?', es: '¿Los archivos son muy pesados para CAM?' },
        a: { en: 'No. NZXT recommends 60 MB or less, and all of these are under 50 MB. The exact size is on the download button.',
             es: 'No. NZXT recomienda 60 MB o menos, y todos estos pesan menos de 50 MB. El tamaño exacto está en el botón de descarga.' } },
    ],
  },
  {
    id: 'nzxt-kraken-plus', name: 'NZXT Kraken Plus / Kraken 2023', models: /Plus \(2024\)|\(2023\)/, screen: 'mini', hash: 'kraken-mini', apps: ['cam'], updated: '2026-12-29',
    title: { en: 'Free GIFs for NZXT Kraken Plus and Kraken 2023', es: 'GIF gratis para NZXT Kraken Plus y Kraken 2023' },
    heading: { en: 'GIFs for the NZXT Kraken Plus and Kraken 2023', es: 'GIF para NZXT Kraken Plus y Kraken 2023' },
    description: {
      en: 'Free animated GIFs redrawn for the 240×240 square screen of the NZXT Kraken Plus (2024) and Kraken 240, 280 and 360 (2023), with bigger text and lines.',
      es: 'GIF animados gratis, redibujados para la pantalla cuadrada de 240×240 del NZXT Kraken Plus (2024) y los Kraken 240, 280 y 360 (2023), con letras y trazos más grandes.',
    },
    intro: {
      en: 'These Krakens have a 1.54″ square screen of just 240×240, where a GIF made for a bigger one loses its details. So these {full} designs were redrawn for it, with fewer parts, bigger text and thicker lines.',
      es: 'Estos Kraken tienen una pantalla cuadrada de 1.54″ y solo 240×240, donde un GIF pensado para otra más grande pierde los detalles. Por eso estos {full} diseños están redibujados: menos elementos, letras más grandes y trazos más gruesos.',
    },
    questions: [
      { q: { en: 'My Kraken Plus looks round. Is its screen really square?', es: 'Mi Kraken Plus parece redondo. ¿De verdad la pantalla es cuadrada?' },
        a: { en: 'Yes, up to the 2024 model: the glass is round, but the screen behind it is a square. That’s why pictures fill a square in the middle.',
             es: 'Sí, hasta el modelo de 2024: el vidrio es redondo, pero la pantalla que hay detrás es un cuadrado. Por eso las imágenes ocupan un cuadro en el centro.' } },
      { q: { en: 'And the Kraken Plus 360 RGB from 2026?', es: '¿Y el Kraken Plus 360 RGB de 2026?' },
        a: { en: 'That one does have a round screen, 1.8″ and 360×360. Use the [GIFs for round screens](/nzxt-kraken-elite/).',
             es: 'Ese sí tiene una pantalla redonda, de 1.8″ y 360×360. Usa los [GIF para pantallas redondas](/nzxt-kraken-elite/).' } },
      { q: { en: 'Can I add a temperature?', es: '¿Puedo agregar una temperatura?' },
        a: { en: 'CAM can draw one reading over the GIF on these models. There are no square versions with room for it yet, so the number may cover part of the design.',
             es: 'En estos modelos CAM puede dibujar una lectura sobre el GIF. Todavía no hay versiones cuadradas con espacio para ella, así que el número puede tapar parte del diseño.' } },
      { q: { en: 'Can I rotate it?', es: '¿Se puede girar?' },
        a: { en: 'Yes, in 90-degree steps, with Rotate Display in CAM’s LCD Display panel.',
             es: 'Sí, de 90 en 90 grados, con Rotate Display en el panel LCD Display de CAM.' } },
    ],
  },
  {
    id: 'lian-li-hydroshift', name: 'Lian Li HydroShift II', models: /Lian Li/, screen: 'square', hash: 'kraken-square', apps: ['lian'], updated: '2026-12-29',
    title: { en: 'Free GIFs for Lian Li HydroShift II LCD (480×480)', es: 'GIF gratis para Lian Li HydroShift II LCD (480×480)' },
    heading: { en: 'GIFs for the Lian Li HydroShift II', es: 'GIF para Lian Li HydroShift II' },
    description: {
      en: 'Free animated GIFs for the Lian Li HydroShift II: square 480×480 versions for the LCD‑S and round ones for the LCD‑C, in 19 colours. For L‑Connect 3.',
      es: 'GIF animados gratis para Lian Li HydroShift II: versiones cuadradas de 480×480 para el LCD‑S y redondas para el LCD‑C, en 19 colores. Para L‑Connect 3.',
    },
    intro: {
      en: 'The HydroShift II comes with one of two 480×480 screens: a 3.4″ square one on the LCD‑S, a 2.1″ round one on the LCD‑C. Below are the {full} designs redrawn for the square LCD‑S, with art that reaches the corners. For the LCD‑C, use the [round versions](#kraken-full).',
      es: 'El HydroShift II trae una de dos pantallas de 480×480: cuadrada de 3.4″ en el LCD‑S o redonda de 2.1″ en el LCD‑C. Aquí están los {full} diseños redibujados para el LCD‑S cuadrado, con el dibujo hasta las esquinas. Para el LCD‑C, usa las [versiones redondas](#kraken-full).',
    },
    questions: [
      { q: { en: 'How do I know if mine is the LCD‑S or the LCD‑C?', es: '¿Cómo sé si el mío es LCD‑S o LCD‑C?' },
        a: { en: 'Look at the screen: the LCD‑S is square and the LCD‑C is round. On each design’s page, choose Square or Round.',
             es: 'Mira la pantalla: la del LCD‑S es cuadrada y la del LCD‑C es redonda. En la página de cada diseño, elige Cuadrada o Redonda.' } },
      { q: { en: 'Do they leave room for L‑Connect 3’s widgets?', es: '¿Dejan espacio para los widgets de L‑Connect 3?' },
        a: { en: 'No: they are full-screen designs, so a widget may cover part of the art. The versions with room for temperatures follow NZXT CAM’s layout.',
             es: 'No: son diseños de pantalla completa, así que un widget puede tapar parte del dibujo. Las versiones con espacio para temperaturas siguen la distribución de NZXT CAM.' } },
      { q: { en: 'Has anyone tried them on a HydroShift?', es: '¿Alguien los ha probado en un HydroShift?' },
        a: { en: 'Not that we know of. Size and shape come from Lian Li’s specifications. If you try one, [tell us how it looks](tried).',
             es: 'Que sepamos, todavía no. El tamaño y la forma salen de la ficha de Lian Li. Si pruebas uno, [cuéntanos cómo se ve](tried).' } },
    ],
  },
  {
    id: 'thermaltake', name: 'Thermaltake', models: /Thermaltake/, screen: 'square', hash: 'kraken-square', apps: ['tt'], updated: '2026-12-29',
    title: { en: 'Free GIFs for Thermaltake MAGFloe and TH V3 Ultra', es: 'GIF gratis para Thermaltake MAGFloe y TH V3 Ultra' },
    heading: { en: 'GIFs for Thermaltake’s 3.95″ screens', es: 'GIF para las pantallas de 3.95″ de Thermaltake' },
    description: {
      en: 'Free animated GIFs for the square 3.95″ screen of the Thermaltake MAGFloe 360 Ultra and TH360 V3 Ultra, in 19 colours. For TT RGB PLUS.',
      es: 'GIF animados gratis para la pantalla cuadrada de 3.95″ de los Thermaltake MAGFloe 360 Ultra y TH360 V3 Ultra, en 19 colores. Para TT RGB PLUS.',
    },
    intro: {
      en: 'The MAGFloe 360 Ultra and the TH360 V3 Ultra share a big square screen, 3.95″ across. These {full} designs were redrawn for that shape: round dials got square frames, and the art fills the corners.',
      es: 'El MAGFloe 360 Ultra y el TH360 V3 Ultra comparten una pantalla cuadrada y grande, de 3.95″. Estos {full} diseños están redibujados para esa forma: los medidores redondos tienen marcos cuadrados y el dibujo llena las esquinas.',
    },
    questions: [
      { q: { en: 'Are they the exact size of my screen?', es: '¿Son del tamaño exacto de mi pantalla?' },
        a: { en: 'On the MAGFloe 360 Ultra, yes: 480×480. The TH360 V3 Ultra is 720×720, so the GIF is enlarged and will look a little softer.',
             es: 'En el MAGFloe 360 Ultra, sí: 480×480. El TH360 V3 Ultra es de 720×720, así que el GIF se amplía y se verá un poco menos nítido.' } },
      { q: { en: 'Can I use them as the boot animation?', es: '¿Puedo usarlos como animación de arranque?' },
        a: { en: 'Thermaltake limits boot and standby animations to 30 MB. Almost all the square GIFs are lighter; the exact size is on the download button.',
             es: 'Thermaltake limita a 30 MB las animaciones de arranque y de espera. Casi todos los GIF cuadrados pesan menos; el tamaño exacto está en el botón de descarga.' } },
      { q: { en: 'Which formats does the app take?', es: '¿Qué formatos acepta la app?' },
        a: { en: 'TT RGB PLUS 3.0 takes pictures and videos in JPG, GIF, PNG, MP4, MOV and AVI. These are GIFs, so there is nothing to convert.',
             es: 'TT RGB PLUS 3.0 acepta imágenes y videos en JPG, GIF, PNG, MP4, MOV y AVI. Estos son GIF, así que no hay que convertir nada.' } },
      { q: { en: 'Has anyone tried them on a Thermaltake?', es: '¿Alguien los ha probado en un Thermaltake?' },
        a: { en: 'Not yet, as far as we know. If you do, [tell us how it looks](tried).', es: 'Que sepamos, todavía no. Si lo haces, [cuéntanos cómo se ve](tried).' } },
    ],
  },
  {
    id: 'corsair-titan-lcd', name: 'Corsair TITAN RX LCD', models: /Corsair/, screen: 'round', hash: 'kraken-full', apps: ['icue'], updated: '2026-12-29',
    title: { en: 'Free GIFs for Corsair iCUE LINK TITAN RX LCD', es: 'GIF gratis para Corsair iCUE LINK TITAN RX LCD' },
    heading: { en: 'GIFs for the Corsair TITAN RX LCD', es: 'GIF para Corsair TITAN RX LCD' },
    description: {
      en: 'Free animated GIFs for the round 2.1″ screen of the Corsair iCUE LINK TITAN RX LCD: seamless loops, full screen, full colour or neon. For iCUE.',
      es: 'GIF animados gratis para la pantalla redonda de 2.1″ del Corsair iCUE LINK TITAN RX LCD: loops perfectos, a pantalla completa, a todo color o neón. Para iCUE.',
    },
    intro: {
      en: 'The TITAN RX LCD has a round 2.1″ screen of 480×480. These {full} full-screen designs are round too, drawn at 640×640, so there is resolution to spare and nothing important in the corners.',
      es: 'El TITAN RX LCD tiene una pantalla redonda de 2.1″ y 480×480. Estos {full} diseños de pantalla completa también son redondos, dibujados a 640×640, así que sobra resolución y no hay nada importante en las esquinas.',
    },
    questions: [
      { q: { en: 'Will iCUE take the file?', es: '¿iCUE aceptará el archivo?' },
        a: { en: 'Corsair documents a 30 MB limit for GIFs on its ELITE LCD line. If iCUE turns one down, try another colour: the size of each is on its download button.',
             es: 'Corsair documenta un máximo de 30 MB para los GIF de su línea ELITE LCD. Si iCUE rechaza uno, prueba otro color: el tamaño de cada uno está en su botón de descarga.' } },
      { q: { en: 'Will it move smoothly?', es: '¿Se moverá con fluidez?' },
        a: { en: 'It should: the screen runs at 30 frames per second and the GIFs at 25.', es: 'Debería: la pantalla trabaja a 30 cuadros por segundo y los GIF a 25.' } },
      { q: { en: 'Can I use the versions with temperatures?', es: '¿Puedo usar las versiones con temperaturas?' },
        a: { en: 'Better not: they leave room where NZXT CAM draws its numbers, not iCUE. The full-screen ones on this page suit a Corsair best.',
             es: 'Mejor no: dejan el espacio donde dibuja sus números NZXT CAM, no iCUE. En un Corsair convienen los de pantalla completa, que son los de esta página.' } },
      { q: { en: 'Has anyone tried them on a TITAN?', es: '¿Alguien los ha probado en un TITAN?' },
        a: { en: 'Not yet, as far as we know. If you do, [tell us how it looks](tried).', es: 'Que sepamos, todavía no. Si lo haces, [cuéntanos cómo se ve](tried).' } },
    ],
  },
  {
    id: 'xyz-view-pro-msd901', name: 'XYZ VIEW PRO MSD901', models: /XYZ/, screen: 'xyz', hash: 'xyz', apps: [], updated: '2026-12-29',
    title: { en: 'Free themes for the XYZ VIEW PRO MSD901 (.vmax)', es: 'Temas gratis para XYZ VIEW PRO MSD901 (.vmax)' },
    heading: { en: 'Themes for the XYZ VIEW PRO MSD901', es: 'Temas para XYZ VIEW PRO MSD901' },
    description: {
      en: 'Free .vmax themes for the XYZ VIEW PRO MSD901 strip (1920×462), horizontal and vertical, with your CPU, GPU, RAM and network live over animated art.',
      es: 'Temas .vmax gratis para la pantalla XYZ VIEW PRO MSD901 (1920×462), horizontales y verticales, con tu CPU, GPU, RAM y red en vivo sobre un fondo animado.',
    },
    intro: {
      en: '{strips} themes for the 9.16″ strip, each in a horizontal and a vertical version. A theme is a .vmax file: animated art over which XYZ Nexus Software shows the time and your CPU, GPU, RAM and network, live.',
      es: '{strips} temas para la pantalla alargada de 9.16″, cada uno en versión horizontal y vertical. Un tema es un archivo .vmax: un fondo animado sobre el que XYZ Nexus Software muestra la hora y tu CPU, GPU, RAM y red en vivo.',
    },
    questions: [
      { q: { en: 'Can I stand the screen up?', es: '¿Puedo poner la pantalla de pie?' },
        a: { en: 'Yes: every theme has a vertical version (462×1920), redesigned for that shape. It’s a separate theme, so you can install both. [See the vertical ones](#xyz-vertical).',
             es: 'Sí: todos los temas tienen una versión vertical (462×1920), rediseñada para esa forma. Es un tema aparte, así que puedes instalar los dos. [Ver los verticales](#xyz-vertical).' } },
      { q: { en: 'Why do the numbers show in a thin font?', es: '¿Por qué los números salen con una letra delgada?' },
        a: { en: 'The app didn’t find the theme’s font. Step 4 of the installation says where its folder goes; the current downloads create it by themselves.',
             es: 'La app no encontró la fuente del tema. El paso 4 de la instalación dice dónde va su carpeta; las descargas actuales la crean solas.' } },
      { q: { en: 'Can I rename the file?', es: '¿Puedo cambiarle el nombre al archivo?' },
        a: { en: 'Better not: XYZ Nexus Software uses it as the theme’s name.', es: 'Mejor no: XYZ Nexus Software lo usa como nombre del tema.' } },
    ],
  },
];
