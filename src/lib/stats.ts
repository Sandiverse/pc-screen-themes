// Browser: votes and download counts. The page asks /api/stats/ once. If it isn't available (no Supabase keys, or
// the database is asleep) everything built on it stays hidden and the rest of the page works the same.
export type Vote = -1 | 0 | 1;
export interface Stats {
  at: number;
  files: Record<string, [likes: number, downloads: number]>;
  designs: Record<string, [likes: number, downloads: number]>;
  rank: Record<string, number>; // each design's ('kraken/jarvis') place by popularity; empty until something is voted or downloaded
}
interface Mine { design?: string; vote: Vote; likes: number; at: number }

let pending: Promise<Stats | undefined> | undefined;
// after the page: the counts are the last thing anyone waits for
const loaded = () => (document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((ok) => addEventListener('load', () => ok(), { once: true })));
export const loadStats = () =>
  (pending ??= loaded().then(() => fetch('/api/stats/')).then((r) => (r.ok ? (r.json() as Promise<Stats>) : undefined)).catch(() => undefined));

// This browser's own votes. Nothing is stored until someone votes; if storage is blocked, they last for the visit.
const VOTER = 'pst-voter', VOTES = 'pst-votes';
let votes: Record<string, Mine> = {};
let voter = '';

export const myVote = (file: string): Vote => votes[file]?.vote ?? 0;

/** A file's likes: the counts can be a couple of minutes old, so after voting the newer number from the vote is used. */
export function likes(file: string, stats?: Stats): number {
  const mine = votes[file];
  return mine && mine.at > (stats?.at ?? 0) ? mine.likes : (stats?.files[file]?.[0] ?? 0);
}

/** Sends a vote; 'limit' when this network has voted too much, 'error' when it couldn't be saved. */
export async function sendVote(file: string, value: Vote): Promise<'ok' | 'limit' | 'error'> {
  voter ||= crypto.randomUUID();
  try {
    const r = await fetch('/api/vote/', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ file, voter, value }),
    });
    if (!r.ok) return r.status === 429 ? 'limit' : 'error';
    votes[file] = await r.json();
  } catch {
    return 'error';
  }
  try {
    localStorage.setItem(VOTER, voter);
    localStorage.setItem(VOTES, JSON.stringify(votes));
  } catch { /* storage blocked */ }
  return 'ok';
}

// The counts this visit's own downloads got back, kept for the visit so a reload doesn't show an older number
const DOWNLOADS = 'pst-downloads';
let counted: Record<string, { design?: string; downloads: number; at: number }> = {};

/** Reads what this browser remembers: at first, and again when Back brings a page out of the browser's memory. */
export function readOwn() {
  try {
    votes = JSON.parse(localStorage.getItem(VOTES) ?? '{}') ?? {};
    voter = localStorage.getItem(VOTER) ?? '';
    counted = JSON.parse(sessionStorage.getItem(DOWNLOADS) ?? '{}') ?? {};
  } catch { /* storage blocked */ }
}
readOwn();

export function downloads(file: string, stats?: Stats): number {
  const mine = counted[file];
  return mine && mine.at > (stats?.at ?? 0) ? mine.downloads : (stats?.files[file]?.[1] ?? 0);
}

/** A design's likes and downloads, all its variants together, with this browser's own if they are newer than `stats`. */
export function designTotals(design: string, stats?: Stats): [likes: number, downloads: number] {
  let [l, d] = stats?.designs[design] ?? [0, 0];
  const newer = (x: { design?: string; at: number }) => x.design === design && x.at > (stats?.at ?? 0);
  for (const [file, x] of Object.entries(votes)) if (newer(x)) l += x.likes - (stats?.files[file]?.[0] ?? 0);
  for (const [file, x] of Object.entries(counted)) if (newer(x)) d += x.downloads - (stats?.files[file]?.[1] ?? 0);
  return [l, d];
}

/** Counts a download beside the click that starts it (keepalive: it arrives even if the page is closed). */
export async function recordDownload(file: string, release: string) {
  try {
    const r = await fetch('/api/download/', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ file, release }), keepalive: true,
    });
    if (r.ok) counted[file] = await r.json();
    sessionStorage.setItem(DOWNLOADS, JSON.stringify(counted));
  } catch { /* not counted, or storage blocked: the download goes on */ }
}
