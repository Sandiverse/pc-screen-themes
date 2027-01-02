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
  // for search engines (lib/seo.ts)
  metaTitle: { en: 'Free GIFs for NZXT Kraken and AIO LCD screens', es: 'GIF gratis para NZXT Kraken y coolers con LCD' },
  metaGif: { en: 'Free animated GIF for NZXT Kraken, Lian Li, Corsair and Thermaltake, in {n} colours.', es: 'GIF animado gratis para NZXT Kraken, Lian Li, Corsair y Thermaltake, en {n} colores.' },
  metaGifRound: { en: 'Free animated GIF for the NZXT Kraken Elite, in {n} colours.', es: 'GIF animado gratis para el NZXT Kraken Elite, en {n} colores.' },
  metaScene: { en: 'Free animated GIF for the NZXT Kraken Elite, with or without CAM’s temperatures.', es: 'GIF animado gratis para el NZXT Kraken Elite, con o sin las temperaturas de CAM.' },
  metaXyz: { en: 'Free .vmax theme for the XYZ VIEW PRO MSD901.', es: 'Tema .vmax gratis para XYZ VIEW PRO MSD901.' },
  metaNews: { en: 'New designs, colours and screens in the gallery of free animated themes for NZXT Kraken, other AIO coolers and the XYZ VIEW PRO MSD901.', es: 'Diseños, colores y pantallas nuevas en la galería de temas animados gratis para NZXT Kraken, otros coolers AIO y la XYZ VIEW PRO MSD901.' },
  metaInstall: { en: 'How to put a GIF on your cooler’s screen with NZXT CAM, iCUE, L‑Connect 3 or TT RGB PLUS, and a .vmax theme on the XYZ VIEW PRO MSD901, step by step.', es: 'Cómo poner un GIF en la pantalla de tu cooler con NZXT CAM, iCUE, L‑Connect 3 o TT RGB PLUS, y un tema .vmax en la XYZ VIEW PRO MSD901, paso a paso.' },
  altGif: { en: '{name}, animated GIF: {text}', es: '{name}, GIF animado: {text}' },
  altTheme: { en: '{name}, animated theme: {text}', es: '{name}, tema animado: {text}' },

  // pages by model (pages/[lang]/[cooler].astro)
  byModel: { en: 'Themes by model', es: 'Temas por modelo' },
  modelName: { en: 'Model', es: 'Modelo' },
  modelScreen: { en: 'Screen', es: 'Pantalla' },
  modelStatus: { en: 'Status', es: 'Estado' },
  modelPick: { en: 'Choose a colour and download', es: 'Elegir color y descargar' },
  modelDesigns: { en: 'Designs', es: 'Diseños' },
  modelQuestions: { en: 'Questions', es: 'Preguntas' },

  // every page (Layout.astro)
  navNews: { en: 'What’s new', es: 'Novedades' },
  navInstall: { en: 'How to install', es: 'Cómo se instala' },
  menu: { en: 'Menu', es: 'Menú' },
  close: { en: 'Close', es: 'Cerrar' },
  done: { en: 'Done', es: 'Listo' },
  footCode: { en: 'Code on GitHub', es: 'Código en GitHub' },
  footIdea: { en: 'Suggest a design', es: 'Pedir un diseño' },
  footMore: { en: 'Privacy and credits', es: 'Privacidad y créditos' },

  // make your own dragon (pages/[lang]/create.astro)
  makeTitle: { en: 'Make your dragon', es: 'Crea tu dragón' },
  makeText: { en: 'Choose the dragon, the background, the metal and every gem. Download a ready-made one, or make your own: free, for your cooler or for the strip.', es: 'Elige el dragón, el fondo, el metal y cada gema. Descarga uno ya listo o crea el tuyo: gratis, para tu cooler o para la pantalla alargada.' },
  makeSpeed: { en: 'It’s drawn live on your device. On a phone or a modest computer, the preview can be slow or jerky, and making a file can take several minutes. The finished file always runs smoothly.', es: 'Se dibuja en vivo en tu dispositivo. En un teléfono o una computadora modesta, la vista previa puede ir lenta o a tirones, y crear un archivo puede tardar varios minutos. El archivo final siempre va fluido.' },
  metaMake: { en: 'Design your own animated dragon for the NZXT Kraken’s round screen or the XYZ VIEW PRO MSD901: scales, metal, gems and sky. Free GIF or .vmax theme, made in your browser.', es: 'Diseña tu propio dragón animado para la pantalla redonda del NZXT Kraken o la XYZ VIEW PRO MSD901: escamas, metal, gemas y cielo. GIF o tema .vmax gratis, hecho en tu navegador.' },
  makeCard: { en: 'You choose the dragon, the background, the metal and every gem.', es: 'Tú eliges el dragón, el fondo, el metal y cada gema.' },
  makeMore: { en: 'More colours, backgrounds and gems: make your own', es: 'Más colores, fondos y gemas: crea el tuyo' },
  makeStart: { en: 'Make mine', es: 'Crear el mío' },
  makeRound: { en: 'Round · cooler', es: 'Redonda · cooler' },
  makeStrip: { en: 'Strip · XYZ', es: 'Alargada · XYZ' },
  makeLoading: { en: 'Sculpting the dragon…', es: 'Esculpiendo el dragón…' },
  makeFailed: { en: 'The dragon couldn’t be drawn here. It needs a browser with WebGL 2; you can still download the ready-made ones.', es: 'No se pudo dibujar el dragón aquí. Hace falta un navegador con WebGL 2; las combinaciones listas sí las puedes descargar.' },
  makeFailedHere: { en: 'The dragon couldn’t be drawn on this device ({why}). You can still download the ready-made ones.', es: 'No se pudo dibujar el dragón en este dispositivo ({why}). Las combinaciones listas sí las puedes descargar.' },
  makeNoGpu: { en: 'This computer has no graphics to draw it with, and the dragon would take far too long. You can still download the ready-made ones.', es: 'Este equipo no tiene gráficos con los que dibujarlo y el dragón tardaría demasiado. Las combinaciones listas sí las puedes descargar.' },
  makePlay: { en: 'See it move', es: 'Ver en movimiento' },
  makeStop: { en: 'Stop', es: 'Detener' },
  makeNumbers: { en: 'Sample numbers', es: 'Números de ejemplo' },
  makeSurprise: { en: 'Surprise me', es: 'Sorpréndeme' },
  makeReady: { en: 'Ready to download', es: 'Listas para descargar' },
  makeReadyText: { en: 'Pick one: it downloads at once, or you can change whatever you like.', es: 'Elige una: se descarga al instante, o cámbiale lo que quieras.' },
  makeGems: { en: 'Gems', es: 'Gemas' },
  makeSame: { en: 'Same gem on all three', es: 'La misma en los tres' },
  pickDragon: { en: 'Dragon', es: 'Dragón' },
  pickAccent: { en: 'Edges of its scales', es: 'Filo de las escamas' },
  pickSky: { en: 'Background', es: 'Fondo' },
  pickMetal: { en: 'Metal of the case', es: 'Metal del borde' },
  pickScrews: { en: 'Screws', es: 'Tornillos' },
  pickScrewsRound: { en: 'Screws and hands', es: 'Tornillos y agujas' },
  pickBall: { en: 'The dragon’s stone', es: 'Piedra del dragón' },
  pickJewels: { en: 'Small jewels', es: 'Joyas pequeñas' },
  pickCPU: { en: 'CPU gauge', es: 'Medidor de CPU' },
  pickGPU: { en: 'GPU gauge', es: 'Medidor de GPU' },
  pickRAM: { en: 'RAM gauge', es: 'Medidor de RAM' },
  makeFile: { en: 'Your file', es: 'Tu archivo' },
  makeName: { en: 'Name', es: 'Nombre' },
  makeNameHint: { en: 'Letters and numbers only.', es: 'Solo letras y números.' },
  makeGif: { en: 'Make my GIF', es: 'Crear mi GIF' },
  makeVmax: { en: 'Make my .vmax theme', es: 'Crear mi tema .vmax' },
  makeDownload: { en: 'Download', es: 'Descargar' },
  makeIsReady: { en: 'This one is ready: it downloads at once.', es: 'Esta ya está lista: se descarga al instante.' },
  makeWhere: { en: 'It’s made right here, on your computer; nothing is uploaded. How long it takes depends on your graphics card.', es: 'Se crea aquí mismo, en tu computadora; no se sube nada. Cuánto tarda depende de tu tarjeta gráfica.' },
  makeTime: { en: 'On this one, about {n}.', es: 'En esta, unos {n}.' },
  makeTimeFast: { en: 'On this one, less than a minute.', es: 'En esta, menos de un minuto.' },
  makeSlow: { en: 'If you’d rather not wait, the ready-made ones download at once.', es: 'Si no quieres esperar, las combinaciones listas se descargan al instante.' },
  makeMinutes: { en: '{n} min', es: '{n} min' },
  makeWorking: { en: 'Making it… {p} %', es: 'Creando… {p} %' },
  makeLeft: { en: '{n} left', es: 'faltan {n}' },
  makeLeftLess: { en: 'less than a minute left', es: 'falta menos de un minuto' },
  makeKeep: { en: 'You can keep using this page, but don’t close it.', es: 'Puedes seguir usando la página, pero no la cierres.' },
  makeCancel: { en: 'Cancel', es: 'Cancelar' },
  makeDone: { en: 'Done: {file} is in your downloads.', es: 'Listo: {file} está en tus descargas.' },
  makeAgain: { en: 'Download it again', es: 'Descargarlo otra vez' },
  makeBroken: { en: 'Something went wrong and it couldn’t be made. Try again, or close other heavy programs first.', es: 'Algo falló y no se pudo crear. Inténtalo otra vez, o cierra antes otros programas pesados.' },
  makeNoVideo: { en: 'This browser can’t make .vmax themes. Try Chrome or Edge on a computer.', es: 'Este navegador no puede crear temas .vmax. Prueba con Chrome o Edge en una computadora.' },
  makePhone: { en: 'On a phone you can design it and download the ready-made ones. To make your own, open its link on your computer.', es: 'Desde el celular puedes diseñarlo y descargar las combinaciones listas. Para crear la tuya, abre su enlace en tu computadora.' },
  makeLink: { en: 'Copy link', es: 'Copiar enlace' },
  makeLinkCopied: { en: 'Link copied: it opens this dragon.', es: 'Enlace copiado: abre este dragón.' },
  makeSave: { en: 'Save to my dragons', es: 'Guardar en mis dragones' },
  makeSaved: { en: 'Saved to your dragons.', es: 'Guardado en tus dragones.' },
  makeMine: { en: 'My dragons', es: 'Mis dragones' },
  makeMineText: { en: 'They’re kept in this browser. Copy a dragon’s link to have it anywhere.', es: 'Se guardan en este navegador. Copia el enlace de un dragón para tenerlo en cualquier parte.' },
  makeMineNone: { en: 'The ones you save or make will be here.', es: 'Aquí quedarán los que guardes o crees.' },
  makeOpen: { en: 'Open {name}', es: 'Abrir {name}' },
  makeDelete: { en: 'Delete {name}', es: 'Borrar {name}' },

  // home page
  homeTitle: { en: 'Animated themes for your PC’s screen', es: 'Temas animados para la pantalla de tu PC' },
  homeText: { en: 'Free, and they loop seamlessly. Pick your screen and download the one you like.', es: 'Gratis y con loop perfecto. Elige tu pantalla y descarga el que te guste.' },
  screenAsk: { en: 'Which screen do you have?', es: '¿Qué pantalla tienes?' },
  screenFind: { en: 'Not yours? Find it by model', es: '¿No es la tuya? Búscala por modelo' },
  screenWhich: { en: 'Which one is mine?', es: '¿Cuál es la mía?' },
  screenChange: { en: 'Change screen', es: 'Cambiar de pantalla' },
  finderTitle: { en: 'Find your screen', es: 'Busca tu pantalla' },
  finderHint: { en: 'For example: Kraken Plus', es: 'Por ejemplo: Kraken Plus' },
  finderLabel: { en: 'Search by model', es: 'Buscar por modelo' },
  finderNone: { en: 'It isn’t on the list. Look at the shape of its screen and choose that one.', es: 'No está en la lista. Fíjate en la forma de su pantalla y elige esa.' },
  tested: { en: 'tested', es: 'probada' },
  untested: { en: 'not tested yet', es: 'sin probar' },
  untestedScreen: { en: 'Not tested on a real screen yet.', es: 'Aún sin probar en una pantalla real.' },
  viewLabel: { en: 'Kind of design', es: 'Tipo de diseño' },
  viewFull: { en: 'Full screen', es: 'Pantalla completa' },
  viewTemp: { en: 'With temperatures', es: 'Con temperaturas' },
  sortNew: { en: 'Newest', es: 'Más nuevos' },
  filterMix: { en: 'Mixed', es: 'Variados' },

  // a design's page
  back: { en: 'Themes for {screen} screens', es: 'Temas para pantalla {screen}' },
  roundOnly: { en: 'For round screens only.', es: 'Solo para pantallas redondas.' },
  modeFull: { en: 'No numbers: for CAM’s GIF / image mode.', es: 'Sin números: para el modo GIF / imagen de CAM.' },
  modeDual: { en: 'Leaves the middle free for two CAM readings.', es: 'Deja libre el centro para dos lecturas de CAM.' },
  modeSingle: { en: 'Leaves the middle free for one big CAM reading.', es: 'Deja libre el centro para una lectura grande de CAM.' },
  modeTriple: { en: 'Leaves room for three CAM readings.', es: 'Deja libre el espacio para tres lecturas de CAM.' },
  play: { en: 'Play', es: 'Reproducir' },
  pause: { en: 'Pause', es: 'Pausar' },
  camShow: { en: 'Show CAM’s numbers', es: 'Mostrar números de CAM' },
  camHide: { en: 'Hide CAM’s numbers', es: 'Ocultar números de CAM' },
  liveMini: { en: 'Enlarged: on your 1.54″ screen it will look sharper.', es: 'Ampliada: en tu pantalla de 1.54″ se verá más nítida.' },
  sampleNote: { en: 'Sample values: on your screen the app shows your real data.', es: 'Valores de ejemplo: en tu pantalla la app muestra tus datos reales.' },
  downloadVmax: { en: 'Download theme', es: 'Descargar tema' },
  share: { en: 'Share', es: 'Compartir' },
  shareToPc: { en: 'To my PC', es: 'A mi PC' },
  shareLabel: { en: 'Share this theme, or send it to your PC', es: 'Compartir este tema, o enviarlo a tu PC' },
  shareCopied: { en: 'Link copied: it opens this theme in this colour.', es: 'Enlace copiado: abre este tema en este color.' },
  triedAsk: { en: 'Already using it?', es: '¿Ya lo usas?' },
  triedCooler: { en: 'Tell us how it looks on your cooler', es: 'Cuéntanos cómo se ve en tu cooler' },
  triedScreen: { en: 'Tell us how it looks on your screen', es: 'Cuéntanos cómo se ve en tu pantalla' },
  nextIn: { en: 'Now, in {app}:', es: 'Ahora, en {app}:' },
  nextXyz: { en: 'Now, in XYZ Nexus Software:', es: 'Ahora, en XYZ Nexus Software:' },
  nextXyzSteps: {
    en: 'Keep the file’s name: the app uses it as the theme’s.|Go to Devices → Device Theme and click “Theme import”.|Close the app completely, open it again and pick the theme under Skin Selection.',
    es: 'No le cambies el nombre al archivo: la app lo usa para el tema.|Ve a Devices → Device Theme y haz clic en “Theme import”.|Cierra la app por completo, ábrela de nuevo y elige el tema en Skin Selection.',
  },
  howTo: { en: 'How to install', es: 'Cómo se instala' },
  tempNote: { en: 'The temperature numbers come from NZXT CAM, not from the GIF.', es: 'Los números de temperatura los pone NZXT CAM, no vienen en el GIF.' },
  more: { en: 'More designs for your screen', es: 'Más diseños para tu pantalla' },

  // what's new (pages/[lang]/news.astro)
  newsText: { en: 'New designs, colours and screens, newest first.', es: 'Diseños, colores y pantallas nuevas, de lo más reciente a lo más antiguo.' },
  newsGifs: { en: '{n} files', es: '{n} archivos' },

  // how to install (install/KrakenSteps.astro, pages/[lang]/install.astro)
  installText: { en: 'Pick your screen’s app. It takes about a minute.', es: 'Elige la app de tu pantalla. Toma cerca de un minuto.' },
  installCoolers: { en: 'Coolers with a screen', es: 'Coolers con pantalla' },
  installApp: { en: 'Your cooler’s app', es: 'La app de tu cooler' },
  installCamOpen: { en: 'Open NZXT CAM ({link}) and go to the Lighting tab.', es: 'Abre NZXT CAM ({link}) y entra a la pestaña Lighting.' },
  installCamPanel: { en: 'Open your Kraken’s LCD Display panel.', es: 'Abre el panel LCD Display de tu Kraken.' },
  installCamFull: { en: 'Set the mode to Image/GIF, click Upload and choose the file.', es: 'Elige el modo Image/GIF, haz clic en Upload y elige el archivo.' },
  installCamMode: { en: 'Set the mode to {mode} Infographic + GIF and upload the file: the design leaves room for the numbers.', es: 'Elige el modo {mode} Infographic + GIF y sube el archivo: el diseño deja espacio para los números.' },
  installCamTemps: {
    en: 'If you downloaded a design with temperatures, choose the mode you downloaded instead: Dual, Single or Triple Infographic + GIF.',
    es: 'Si descargaste un diseño con temperaturas, elige en cambio el modo que descargaste: Dual, Single o Triple Infographic + GIF.',
  },
  installOther: {
    en: 'Open {app} and select your cooler.|Go to its screen’s settings.|Upload the GIF as its image or animation.',
    es: 'Abre {app} y selecciona tu cooler.|Entra a la configuración de su pantalla.|Sube el GIF como imagen o animación.',
  },

  downloadGif: { en: 'Download GIF', es: 'Descargar GIF' },
  details: { en: 'Details', es: 'Detalles' },
  krakenSpecs: { en: '{px}×{px} · {fps} fps · {s} s loop · GIF', es: '{px}×{px} · {fps} fps · loop de {s} s · GIF' },
  xyzSpecs: { en: '1920×462 · {s} s loop · .vmax for XYZ Nexus Software', es: '1920×462 · loop de {s} s · .vmax para XYZ Nexus Software' },
  xyzSpecsBoth: {
    en: '1920×462 or 462×1920 (vertical) · {s} s loop · .vmax for XYZ Nexus Software',
    es: '1920×462 o 462×1920 (vertical) · loop de {s} s · .vmax para XYZ Nexus Software',
  },
  liveData: { en: 'Live data', es: 'Datos en vivo' },
  copy: { en: 'Copy', es: 'Copiar' },
  copied: { en: 'Copied', es: 'Copiado' },
  playPreview: { en: 'Animated preview of {name}', es: 'Vista previa animada de {name}' },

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

  // home page: the bar over the cards (Filters.astro)
  filterColour: { en: 'Colour', es: 'Color' },
  sort: { en: 'Sort by', es: 'Ordenar por' },
  sortFeatured: { en: 'Featured', es: 'Destacados' },
  sortPopular: { en: 'Most popular', es: 'Más populares' },
  cardTotals: { en: 'All its variants together', es: 'Todas sus variantes juntas' },
  cardLikes: { en: 'likes', es: 'me gusta' },

  camLink: { en: 'download it from NZXT if you don’t have it', es: 'descárgalo desde NZXT si no lo tienes' },
  xyzStep0: {
    en: 'Install XYZ Nexus Software, the app that runs this screen: download it from {link}, in its Software section.',
    es: 'Instala XYZ Nexus Software, la app que maneja esta pantalla: descárgala desde {link}, en su sección Software.',
  },
  xyzSoftwareLink: { en: 'the XYZ VIEW PRO MSD901 product page', es: 'la página del producto XYZ VIEW PRO MSD901' },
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
    en: 'Fan-made and unofficial. The brands, and J.A.R.V.I.S., belong to their owners: NZXT, Corsair, Lian Li, Thermaltake, XYZ / Hailian Zhixin and Marvel.',
    es: 'Hecho por fans, no oficial. Las marcas, y J.A.R.V.I.S., pertenecen a sus dueños: NZXT, Corsair, Lian Li, Thermaltake, XYZ / Hailian Zhixin y Marvel.',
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
