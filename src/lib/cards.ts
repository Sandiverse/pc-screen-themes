// Browser: dresses a card in one screen and colour: its frame, poster, live preview and link (Card.astro writes data-looks).

/** What a card looks like on one screen. '*' stands for the colour in every address. */
export interface Look { key: string; poster: string; live: string; clip?: string; fresh: number }   // clip: a full-colour design's recording

interface Card { href: string; own: string; colours: string[]; looks: Record<string, Look>; cam?: string }
const known = new WeakMap<HTMLAnchorElement, Card>();
const read = (card: HTMLAnchorElement): Card => {
  let c = known.get(card);
  if (!c) {
    c = { ...JSON.parse(card.dataset.looks!), href: card.getAttribute('href')!, cam: card.querySelector<HTMLElement>('[data-cam-layer]')?.style.getPropertyValue('--cam') } as Card;
    known.set(card, c);
  }
  return c;
};

const post = (player: HTMLIFrameElement) => player.contentWindow?.postMessage(JSON.parse(player.dataset.look!), location.origin);
/** Once a card's player is ready, it catches up with whatever was chosen while it loaded. */
export function followPlayers(cards: HTMLAnchorElement[]) {
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.data?.ready !== true) return;
    const player = cards.map((c) => c.querySelector<HTMLIFrameElement>('iframe.live')).find((f) => f && f.contentWindow === e.source);
    if (player?.dataset.look) post(player);
  });
}

/** Whether a card's design comes for a screen and, if one is given, in a colour. */
export const comesIn = (card: HTMLAnchorElement, screen: string, colour = '') => {
  const { looks, colours } = read(card);
  return !!looks[screen] && (!colour || colours.includes(colour));
};

/** colour '' = the card's own; camColour: how the sample CAM temperatures look in the chosen colour. */
export function dress(card: HTMLAnchorElement, screen: string, colour = '', camColour = '') {
  if (!card.dataset.looks) return;
  const { href, own, colours, looks, cam } = read(card);
  const on = looks[screen] ? screen : 'round';
  const look = looks[on];
  const chosen = colours.includes(colour);
  const fill = (text: string) => text.replace('*', chosen ? colour : own);
  card.dataset.screen = on;
  card.dataset.fresh = String(look.fresh);
  card.querySelector<HTMLElement>('.lcd')!.dataset.screen = on;
  card.href = chosen || on !== 'round' ? `${href.split('#')[0]}#${fill(look.key)}` : href;
  const img = card.querySelector<HTMLImageElement>('[data-live-poster]');
  if (img && img.getAttribute('src') !== fill(look.poster)) img.src = fill(look.poster);
  card.querySelector<HTMLElement>('[data-cam-layer]')?.style.setProperty('--cam', (chosen && camColour) || cam || '');
  const player = card.querySelector<HTMLElement>('.live');   // its place, or the frame once someone wanted it
  if (!player) return;
  const clip = look.clip && fill(look.clip);
  if (player instanceof HTMLVideoElement) {   // another colour is another recording: its picture shows until it can be seen
    if (!clip || player.getAttribute('src') === clip) return;
    const moving = !player.paused;
    player.classList.remove('on');
    player.addEventListener('loadedmetadata', () => { player.currentTime = Math.min(Number(player.dataset.at), player.duration - 0.1); }, { once: true });
    player.addEventListener('seeked', () => { player.classList.add('on'); if (moving) player.play().catch(() => {}); }, { once: true });
    player.src = clip;
    return;
  }
  const q = new URLSearchParams(look.live.split('?')[1]);
  player.dataset.look = JSON.stringify({ theme: chosen ? colour : own, cam: q.get('cam'), screen: on });
  // not loaded yet: it will load like this; loading: followPlayers catches up; ready: change it
  if (!(player instanceof HTMLIFrameElement)) { player.dataset.src = fill(look.live); if (clip) player.dataset.video = clip; }
  else if (player.dataset.ready) post(player);
}
