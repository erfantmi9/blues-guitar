/**
 * Which backing track the page shows, and the links to it. Pure (no React, no import.meta.glob),
 * so it is unit-tested in backingSelect.test.ts.
 */

/**
 * List order of the backing tracks, in the order the lessons need them. An id not listed here goes
 * after these (by id), so a new track is never hidden; add it here to place it.
 */
export const BACKING_ORDER: readonly string[] = ["a7-shuffle-vamp"];

const rank = (id: string) => {
  const i = BACKING_ORDER.indexOf(id);
  return i === -1 ? BACKING_ORDER.length : i;
};
export const compareBackingTracks = (a: { id: string }, b: { id: string }) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id);

/**
 * The track to show: the one in the URL (?track=, a link from a lesson), else the last one chosen,
 * else the first in the list. Unknown ids (a removed track, a typo) are skipped, never an error.
 */
export function pickBackingTrack<T extends { id: string }>(tracks: readonly T[], urlId: string | null, storedId: string | null | undefined): T | undefined {
  const find = (id: string | null | undefined) => (id ? tracks.find((t) => t.id === id) : undefined);
  return find(urlId) ?? find(storedId) ?? tracks[0];
}

/** Link to one backing track (used by lessons) */
export const backingHref = (trackId: string) => `/backing?track=${encodeURIComponent(trackId)}`;

/** The track id a link points to, if it is a /backing link with ?track= (for the lesson content check) */
export function backingTrackIdOf(href: string): string | null {
  const [path, query = ""] = href.split("?");
  if (path !== "/backing") return null;
  return new URLSearchParams(query).get("track");
}
