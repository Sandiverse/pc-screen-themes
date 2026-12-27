// Browser: votes and download counts. The page asks /api/stats/ once. If it isn't available (no Supabase keys, or
// the database is asleep) everything built on it stays hidden and the rest of the page works the same.
export type Vote = -1 | 0 | 1;
export interface Stats {
  at: number;
  files: Record<string, [likes: number, downloads: number]>;
  designs: Record<string, [likes: number, downloads: number]>;
  rank: Record<string, number>; // each design's ('kraken/jarvis') place by popularity; empty until something is voted or downloaded
}
interface Mine { vote: Vote; likes: number; at: number }

let pending: Promise<Stats | undefined> | undefined;
export const loadStats = () =>
  (pending ??= fetch('/api/stats/').then((r) => (r.ok ? (r.json() as Promise<Stats>) : undefined)).catch(() => undefined));

// This browser's own votes. Nothing is stored until someone votes; if storage is blocked, they last for the visit.
const VOTER = 'pst-voter', VOTES = 'pst-votes';
let votes: Record<string, Mine> = {};
let voter = '';
try {
  votes = JSON.parse(localStorage.getItem(VOTES) ?? '{}') ?? {};
  voter = localStorage.getItem(VOTER) ?? '';
} catch { /* storage blocked */ }

export const myVote = (file: string): Vote => votes[file]?.vote ?? 0;

/** A file's likes: the counts can be some minutes old, so after voting the newer number from the vote is used. */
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

/** Counts a download without holding up the click that starts it. */
export function recordDownload(file: string, release: string) {
  const data = JSON.stringify({ file, release });
  navigator.sendBeacon?.('/api/download/', new Blob([data], { type: 'application/json' }));
}
