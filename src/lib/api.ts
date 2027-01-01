// Server only: what the API routes share.
import { SUPABASE_SECRET_KEY } from 'astro:env/server';
import manifest from '../data/manifest.json';
import { usualGem } from '../data/axes';
import { versionsOf } from '../data/versions';

interface Entry { device: string; design: string; axes: Record<string, string | undefined>; file: string; release: string; bytes: number; history?: { release: string; bytes: number }[] }

/** Every downloadable file: its design ('kraken/dividida'), current release, all the releases that held it, the
 *  release of each version it is offered in (version 1 first), and what the database needs to know the variant by. */
export const FILES = new Map((manifest.files as Entry[]).map((f) => [f.file, {
  design: `${f.device}/${f.design}`,
  release: f.release,
  releases: [...(f.history ?? []).map((h) => h.release), f.release],
  versions: versionsOf(f).map((v) => v.release),
  variant: {
    p_file: f.file, p_device: f.device, p_design: f.design,
    // a square version has a single layout, so the database's `layout` says which square it is instead
    // ... and a breed goes where the colour does, as a gem other than the usual one does after it (negro-rubi)
    p_colour: (f.axes.colour ?? f.axes.breed) + (usualGem(f) ? '' : `-${f.axes.gem}`), p_layout: f.axes.screen && f.axes.screen !== 'round' ? f.axes.screen : f.axes.layout,
    p_orientation: f.axes.orientation,
  },
}]));

export const json = (body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });

/**
 * A POST's JSON body, or undefined if it isn't a JSON object. Requiring the JSON content type also keeps other
 * sites out: a browser would first ask for permission (CORS), and these routes never give it.
 */
export async function body(request: Request): Promise<Record<string, unknown> | undefined> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return undefined;
  const data = await request.json().catch(() => undefined);
  return data && typeof data === 'object' && !Array.isArray(data) ? data : undefined;
}

/**
 * A one-way code for a visitor's network, to limit repeat votes without storing the address. IPv6 homes get a
 * whole /64, so only that part counts.
 */
export async function networkHash(address: string): Promise<string> {
  let net = address.replace(/^::ffff:(?=\d+\.)/i, '');
  if (net.includes(':')) {
    const [head, tail] = net.split('%')[0].toLowerCase().split('::');
    const left = head ? head.split(':') : [];
    const right = tail ? tail.split(':') : [];
    const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
    net = groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':');
  }
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', text.encode(SUPABASE_SECRET_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const code = new Uint8Array(await crypto.subtle.sign('HMAC', key, text.encode(net)));
  return btoa(String.fromCharCode(...code.subarray(0, 18)));
}
