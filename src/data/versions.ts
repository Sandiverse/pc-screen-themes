// A theme file's versions: 1 is its first published copy, the last one is the current file. They count that
// file's own changes, unlike the gallery's release tags (v1.13.0), which number whole batches of files.
import releases from './releases.json';
import type { Text } from '../i18n';

/** A release: its date and, if it replaced files, what changed. `repack`: same themes, only the packaging changed,
 *  so the copies it replaced aren't offered as versions. */
export interface Release {
  date: string;
  note?: Text;
  repack?: boolean;
}
export const RELEASES = releases as Record<string, Release>;

/** One published copy of a file. */
export interface Version {
  release: string;
  bytes: number;
}

/** The versions of a manifest entry, oldest first. */
export function versionsOf(f: Version & { file: string; history?: Version[] }): Version[] {
  const all = [...(f.history ?? []), f].map(({ release, bytes }) => ({ release, bytes }));
  for (const { release } of all) if (!RELEASES[release]) throw new Error(`${release} (${f.file}) is missing from releases.json`);
  return all.filter((_, i) => !RELEASES[all[i + 1]?.release]?.repack);
}

/**
 * The name one version is published, and so downloaded, under: 'dividida-rojo-v2.gif'. A file with a single version
 * has no number. Nor does a .vmax, ever: XYZ Nexus Software takes the theme's name from the file's. On GitHub,
 * scripts/version_names.mjs keeps the names this way.
 */
export const assetName = (file: string, n: number, total: number) =>
  total > 1 && file.endsWith('.gif') ? file.replace(/\.gif$/, `-v${n}.gif`) : file;
