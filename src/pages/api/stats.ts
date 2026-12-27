// GET /api/stats/ → likes and downloads per file and per design, and each design's place by popularity.
// Dislikes only weigh in the order; they are never sent. Vercel's CDN keeps the answer for a minute, and
// for one more it may still give it while asking for a new one, so counts are at most two minutes old and the
// database gets few reads however many visits there are. vercel.json also calls it every 4 hours:
// Supabase pauses free projects that go a week with almost no queries.
import type { APIRoute } from 'astro';
import { FILES, json } from '../../lib/api';
import { db } from '../../lib/db';

export const prerender = false;

/** What "popular" means: a like is worth three downloads, a dislike takes three away. */
const score = (likes: number, dislikes: number, downloads: number) => downloads + 3 * (likes - dislikes);

export const GET: APIRoute = async () => {
  const client = db();
  if (!client) return json({ error: 'not configured' }, 503);
  const { data, error } = await client.rpc('all_stats');
  if (error) {
    console.error('stats:', error.message);
    return json({ error: 'unavailable' }, 503);
  }
  const files: Record<string, [likes: number, downloads: number]> = {};
  const designs: Record<string, [likes: number, downloads: number]> = {};
  const scores = new Map([...FILES.values()].map((f) => [f.design, 0]));
  let any = false;
  for (const [file, [likes, dislikes, downloads]] of Object.entries(data as Record<string, [number, number, number]>)) {
    const entry = FILES.get(file);
    if (!entry) continue;   // a theme that is no longer in the gallery
    any = true;
    scores.set(entry.design, scores.get(entry.design)! + score(likes, dislikes, downloads));
    if (!likes && !downloads) continue;   // only dislikes: listing it would give them away
    files[file] = [likes, downloads];
    const total = (designs[entry.design] ??= [0, 0]);
    total[0] += likes;
    total[1] += downloads;
  }
  // each design's place, shared by ties: the page keeps its own order among them
  const levels = [...new Set(scores.values())].sort((a, b) => b - a);
  const rank = any ? Object.fromEntries([...scores].map(([design, s]) => [design, levels.indexOf(s) + 1])) : {};
  return json({ at: Date.now(), files, designs, rank }, 200, 'public, max-age=0, s-maxage=60, stale-while-revalidate=60');
};
