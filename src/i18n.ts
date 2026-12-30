export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];
export type Text = Record<Lang, string>;

export const LANG_NAMES: Text = { en: 'English', es: 'Español' };

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'es' : 'en';
}

/** Site path for a language, e.g. href('es', 'kraken/jarvis') -> /es/kraken/jarvis/ */
export function href(lang: Lang, rest = ''): string {
  const tail = rest.replace(/^\/+|\/+$/g, '');
  return tail ? `/${lang}/${tail}/` : `/${lang}/`;
}

/** Fills {name} placeholders. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? `{${k}}`));
}

export const ui = {
  siteName: { en: 'PC Screen Themes', es: 'PC Screen Themes' },
  metaDescription: {
    en: 'Free animated themes for AIO cooler LCDs, round and square (NZXT Kraken, Corsair, Lian Li, Thermaltake), and the XYZ VIEW PRO MSD901 monitoring strip.',
    es: 'Temas animados gratuitos para las pantallas de coolers AIO, redondas y cuadradas (NZXT Kraken, Corsair, Lian Li, Thermaltake), y la pantalla de monitoreo XYZ VIEW PRO MSD901.',
  },
  skip: { en: 'Skip to content', es: 'Saltar al contenido' },

  heroKicker: { en: 'Neon themes · free downloads', es: 'Temas neón · descargas gratis' },
  heroTitle: { en: 'Animated themes for PC monitoring screens', es: 'Temas animados para pantallas de monitoreo de PC' },
  heroText: {
    en: 'Seamless looping themes for the screens of AIO coolers, round or square (NZXT Kraken and other brands), and the XYZ VIEW PRO MSD901 strip, in neon colours: green, purple, cyan, red, orange, pink and more.',
    es: 'Temas con loop perfecto para las pantallas de coolers AIO, redondas o cuadradas (NZXT Kraken y otras marcas), y la pantalla alargada XYZ VIEW PRO MSD901, en colores neón: verde, morado, cian, rojo, naranja, rosa y más.',
  },
  statKraken: { en: '{designs} designs · {files} GIFs', es: '{designs} diseños · {files} GIFs' },
  statXyz: { en: '{designs} designs · {files} themes', es: '{designs} diseños · {files} temas' },

  krakenText: {
    en: 'GIFs that loop seamlessly every 6 seconds, for the screen on your liquid cooler’s pump. Pick yours and every design takes its shape.',
    es: 'GIF con loop perfecto cada 6 segundos para la pantalla de la bomba de tu refrigeración líquida. Elige la tuya y cada diseño toma su forma.',
  },
  // which screen the visitor's cooler has (ScreenPicker.astro; the screens and coolers are in data/screens.ts)
  screenAsk: { en: 'Which screen do you have?', es: '¿Qué pantalla tienes?' },
  screenFind: { en: 'Not sure? Look up your cooler', es: '¿No sabes cuál es la tuya? Busca tu cooler' },
  coolerName: { en: 'Cooler', es: 'Cooler' },
  coolerScreen: { en: 'Screen', es: 'Pantalla' },
  coolerPick: { en: 'Choose', es: 'Elige' },
  coolerStatus: { en: 'Status', es: 'Estado' },
  untested: { en: 'Not tested', es: 'Sin probar' },
  untestedNote: {
    en: '“Not tested” means the shape matches, but nobody has told us yet how it looks on that cooler.',
    es: '«Sin probar» quiere decir que la forma coincide, pero nadie nos ha confirmado cómo se ve en ese cooler.',
  },
  squareText: {
    en: 'Every full-screen design, redrawn for your screen. There are no square versions with room for temperatures yet.',
    es: 'Todos los diseños de pantalla completa, redibujados para tu pantalla. Por ahora no hay versiones cuadradas con espacio para las temperaturas.',
  },
  roundOnly: {
    en: 'For round screens only: this design is built around CAM’s temperatures.',
    es: 'Solo para pantallas redondas: este diseño está hecho alrededor de las temperaturas de CAM.',
  },
  krakenFull: { en: 'Full-screen designs', es: 'Diseños de pantalla completa' },
  krakenFullText: {
    en: 'Artwork across the whole screen. Almost all of them also come with a dark area for CAM’s temperatures, on the same page.',
    es: 'Arte en toda la pantalla. Casi todos vienen también con una zona oscura para las temperaturas de CAM, en la misma página.',
  },
  krakenTemp: { en: 'Designs for CAM’s temperatures', es: 'Diseños para las temperaturas de CAM' },
  krakenTempText: {
    en: 'The middle band stays dark, so the CPU and GPU temperatures that NZXT CAM draws on top stay readable. Almost all of them also come in full screen, without the dark band, on the same page.',
    es: 'La franja central queda oscura para que se lean bien las temperaturas de CPU y GPU que NZXT CAM dibuja encima. Casi todos vienen también en pantalla completa, sin la franja oscura, en la misma página.',
  },
  xyzText: {
    en: '9.16″ 1920×462 strip. Each theme is a .vmax file for XYZ Nexus Software: an animated background plus live data that the app fills in. Some also come in a vertical version, for the screen standing upright.',
    es: 'Pantalla alargada de 9.16″ y 1920×462. Cada tema es un archivo .vmax para XYZ Nexus Software: un fondo animado más datos en vivo que la app completa. Algunos también vienen en versión vertical, para la pantalla de pie.',
  },

  colours: { en: '{n} colours', es: '{n} colores' },
  colour: { en: '1 colour', es: '1 color' },
  open: { en: 'View & download', es: 'Ver y descargar' },
  orientations: { en: 'Horizontal + vertical', es: 'Horizontal + vertical' },
  layoutFull: { en: 'Full screen', es: 'Pantalla completa' },
  layoutTemp: { en: 'For CAM temps', es: 'Para temperaturas de CAM' },

  allThemes: { en: 'All themes', es: 'Todos los temas' },
  colourPick: { en: 'Colour', es: 'Color' },
  downloadGif: { en: 'Download GIF', es: 'Descargar GIF' },
  downloadVmax: { en: 'Download .vmax', es: 'Descargar .vmax' },
  details: { en: 'Details', es: 'Detalles' },
  krakenSpecs: { en: '{px}×{px} · 25 fps · 6 s loop · GIF', es: '{px}×{px} · 25 fps · loop de 6 s · GIF' },
  xyzSpecs: { en: '1920×462 · {s} s loop · .vmax for XYZ Nexus Software', es: '1920×462 · loop de {s} s · .vmax para XYZ Nexus Software' },
  xyzSpecsBoth: {
    en: '1920×462 or 462×1920 (vertical) · {s} s loop · .vmax for XYZ Nexus Software',
    es: '1920×462 o 462×1920 (vertical) · loop de {s} s · .vmax para XYZ Nexus Software',
  },
  tempNote: {
    en: 'The temperature numbers come from NZXT CAM, not from the GIF.',
    es: 'Los números de temperatura los pone NZXT CAM, no vienen en el GIF.',
  },
  camToggle: { en: 'Show CAM’s temperatures', es: 'Mostrar las temperaturas de CAM' },
  camDark: {
    en: 'The dark area is part of the GIF: it’s where CAM draws its numbers.',
    es: 'La zona oscura es parte del GIF: ahí CAM dibuja sus números.',
  },
  camDarkFull: {
    en: 'Full screen has no dark area: it’s for CAM’s plain GIF mode, without temperatures.',
    es: 'Pantalla completa no la tiene: es para el modo GIF normal de CAM, sin temperaturas.',
  },
  sampleNote: {
    en: 'Preview with sample values. On your screen the app shows your real data.',
    es: 'Vista previa con valores de ejemplo. En tu pantalla la app muestra tus datos reales.',
  },
  liveData: { en: 'Live data', es: 'Datos en vivo' },
  howTo: { en: 'How to install', es: 'Cómo instalar' },
  more: { en: 'More designs', es: 'Más diseños' },
  copy: { en: 'Copy', es: 'Copiar' },
  copied: { en: 'Copied', es: 'Copiado' },
  playPreview: { en: 'Animated preview of {name}', es: 'Vista previa animada de {name}' },
  liveTitle: { en: 'Live preview', es: 'Vista previa en vivo' },
  liveNote: {
    en: 'It looks and moves just like the GIF.',
    es: 'Se ve y se mueve igual que el GIF.',
  },
  liveMini: {
    en: 'Enlarged here: on your 1.54″ screen it will look smaller and sharper.',
    es: 'Aquí está ampliada: en tu pantalla de 1.54″ se verá más pequeña y nítida.',
  },

  // votes and downloads (Votes.astro)
  voteLabel: { en: 'Do you like this variant?', es: '¿Te gusta esta variante?' },
  like: { en: 'Like', es: 'Me gusta' },
  dislike: { en: 'Dislike', es: 'No me gusta' },
  downloadCountOne: { en: '{n} download', es: '{n} descarga' },
  downloadCount: { en: '{n} downloads', es: '{n} descargas' },
  likeCountOne: { en: '{n} like', es: '{n} me gusta' },
  likeCount: { en: '{n} likes', es: '{n} me gusta' },
  allVariants: { en: 'All variants of this design:', es: 'Todas las variantes de este diseño:' },
  voteLimit: { en: 'Too many votes from your network. Try again later.', es: 'Demasiados votos desde tu red. Prueba más tarde.' },
  voteError: { en: 'Your vote couldn’t be saved. Try again.', es: 'No se pudo guardar tu voto. Prueba de nuevo.' },

  // older versions (Versions.astro)
  versionsTitle: { en: 'Other versions', es: 'Otras versiones' },
  versionsOpen: { en: 'Version {n}. Choose another version', es: 'Versión {n}. Elegir otra versión' },
  versionsNote: { en: 'The preview shows the current version.', es: 'La vista previa muestra la versión actual.' },
  version: { en: 'Version {n}', es: 'Versión {n}' },
  versionCurrent: { en: 'Current', es: 'Actual' },
  versionFirst: { en: 'The first version.', es: 'La primera versión.' },
  versionDownload: { en: 'Download', es: 'Descargar' },

  // home page: colour and order (Toolbar.astro)
  filterColour: { en: 'Colour', es: 'Color' },
  filterMix: { en: 'Mixed', es: 'Variados' },
  sort: { en: 'Sort by', es: 'Ordenar por' },
  sortFeatured: { en: 'Featured', es: 'Destacados' },
  sortNew: { en: 'Newest', es: 'Más nuevos' },
  sortPopular: { en: 'Most popular', es: 'Más populares' },
  cardTotals: { en: 'All its variants together', es: 'Todas sus variantes juntas' },
  cardLikes: { en: 'likes', es: 'me gusta' },
  cardDownloads: { en: 'downloads', es: 'descargas' },

  krakenStepGet: { en: 'Download the GIF for your screen, in the colour you like.', es: 'Descarga el GIF de tu pantalla, en el color que prefieras.' },
  krakenStepCam: {
    en: 'With a Kraken: open NZXT CAM ({link}), select your cooler and go to its LCD screen settings.',
    es: 'Con un Kraken: abre NZXT CAM ({link}), selecciona tu cooler y entra a la configuración de su pantalla LCD.',
  },
  krakenStepRound: {
    en: 'With another brand: open its app (iCUE for Corsair, L‑Connect 3 for Lian Li) and go to the cooler’s screen settings.',
    es: 'Con otra marca: abre su app (iCUE en Corsair, L‑Connect 3 en Lian Li) y entra a la configuración de la pantalla del cooler.',
  },
  krakenStepSquare: {
    en: 'Open your cooler’s app (L‑Connect 3 for Lian Li, TT RGB PLUS for Thermaltake) and go to its screen settings.',
    es: 'Abre la app de tu cooler (L‑Connect 3 en Lian Li, TT RGB PLUS en Thermaltake) y entra a la configuración de su pantalla.',
  },
  krakenStepUpload: { en: 'Choose the GIF / image option and upload the file.', es: 'Elige la opción de GIF / imagen y sube el archivo.' },
  camLink: { en: 'download it from NZXT if you don’t have it', es: 'descárgalo desde NZXT si no lo tienes' },
  xyzStep0: {
    en: 'Install XYZ Nexus Software, the app that runs this screen: download it from {link}, in its Software section.',
    es: 'Instala XYZ Nexus Software, la app que maneja esta pantalla: descárgala desde {link}, en su sección Software.',
  },
  xyzSoftwareLink: { en: 'the XYZ VIEW PRO MSD901 product page', es: 'la página del producto XYZ VIEW PRO MSD901' },
  krakenTempStep: {
    en: 'In CAM, set the LCD to the same mode you downloaded (Dual, Single or Triple Infographic + GIF): the design leaves room for its numbers.',
    es: 'En CAM, pon la pantalla en el mismo modo que descargaste (Dual, Single o Triple Infographic + GIF): el diseño deja espacio para sus números.',
  },
  krakenFullStep: {
    en: 'The full-screen version has no room for numbers: use it with the GIF / image option.',
    es: 'La versión de pantalla completa no deja espacio para números: úsala con la opción de GIF / imagen.',
  },
  xyzStep1: {
    en: 'Download the .vmax and keep its file name: the app uses it as the theme name.',
    es: 'Descarga el .vmax y no le cambies el nombre: la app lo usa como nombre del tema.',
  },
  xyzStep2: {
    en: 'In XYZ Nexus Software go to Devices → Device Theme and click “Theme import”.',
    es: 'En XYZ Nexus Software ve a Devices → Device Theme y haz clic en “Theme import”.',
  },
  xyzStep3: {
    en: 'Check the font: the theme’s folder should have a font folder with Alibaba-PuHuiTi-Bold.otf inside. The import creates it. If it’s missing (an older download), create a folder named font there and copy Alibaba-PuHuiTi-Bold.otf into it from the theme’s folder. Without it, XYZ Nexus Software 2.1.6.1 shows the numbers in a thin fallback font.',
    es: 'Revisa la fuente: la carpeta del tema debe tener una carpeta font con Alibaba-PuHuiTi-Bold.otf adentro. La importación la crea. Si no está (una descarga anterior), crea ahí una carpeta llamada font y copia en ella Alibaba-PuHuiTi-Bold.otf, que está en la carpeta del tema. Sin ella, XYZ Nexus Software 2.1.6.1 muestra los números con una fuente delgada de reemplazo.',
  },
  xyzStep4: {
    en: 'Close the app completely, including its tray icon, open it again and pick the theme under Skin Selection.',
    es: 'Cierra la app por completo, incluido su ícono en la bandeja, ábrela de nuevo y elige el tema en Skin Selection.',
  },
  xyzUpdate: {
    en: 'Updating a theme you already have: use “Topic removal” first, import it again, and check that the font folder is still there.',
    es: 'Para actualizar un tema que ya tienes: usa primero “Topic removal”, impórtalo de nuevo y revisa que la carpeta font siga ahí.',
  },

  fieldClock: { en: 'Clock', es: 'Hora' },
  fieldDate: { en: 'Date and weekday', es: 'Fecha y día de la semana' },
  fieldCpu: { en: 'CPU load and temperature', es: 'Uso y temperatura de la CPU' },
  fieldGpu: { en: 'GPU load and temperature', es: 'Uso y temperatura de la GPU' },
  fieldNames: { en: 'CPU and GPU model names', es: 'Modelos de CPU y GPU' },
  fieldRam: { en: 'RAM usage', es: 'Uso de RAM' },
  fieldNet: { en: 'Network upload and download speed', es: 'Velocidad de subida y bajada de red' },
  fieldSpectrum: {
    en: 'Audio spectrum that moves with whatever is playing',
    es: 'Espectro de audio que se mueve con lo que esté sonando',
  },

  disclaimer: {
    en: 'Fan-made and unofficial. Not affiliated with NZXT, Corsair, Lian Li, Thermaltake, XYZ / Hailian Zhixin or Marvel; their names, and Kraken and J.A.R.V.I.S., belong to their owners.',
    es: 'Hecho por fans, no oficial. Sin relación con NZXT, Corsair, Lian Li, Thermaltake, XYZ / Hailian Zhixin ni Marvel; sus nombres, y Kraken y J.A.R.V.I.S., pertenecen a sus dueños.',
  },
  privacy: {
    en: 'Votes and download counts are anonymous. To limit repeats, we keep a random ID for each voter and a one-way code made from the network address, never the address itself.',
    es: 'Los votos y los conteos de descargas son anónimos. Para limitar repeticiones guardamos un identificador al azar por votante y un código irreversible hecho a partir de la dirección de red, nunca la dirección.',
  },
  fontsCredit: {
    en: 'Labels use Orbitron and Share Tech Mono (SIL Open Font License). XYZ themes include the Alibaba PuHuiTi font.',
    es: 'Las etiquetas usan Orbitron y Share Tech Mono (SIL Open Font License). Los temas XYZ incluyen la fuente Alibaba PuHuiTi.',
  },
} satisfies Record<string, Text>;

export type UiKey = keyof typeof ui;

export function t(lang: Lang, key: UiKey, values?: Record<string, string | number>): string {
  const text = ui[key][lang];
  return values ? fill(text, values) : text;
}
