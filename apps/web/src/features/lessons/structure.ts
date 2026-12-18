/**
 * Tracks → stages → lessons. Pure (no import.meta, React or storage), so it is unit-tested.
 */
import type { Duration, Lesson, Stage, StageMeta, Track, TrackId } from "@bg/shared";
import { backingTrackIdOf } from "@/features/practice/backingSelect";

/**
 * Stages grouped by track (track display order, then file order within the track),
 * each with its 1-based position in its track and its lessons sorted by session.
 */
export function buildStages(metas: readonly StageMeta[], tracks: readonly Track[], lessons: readonly Lesson[]): Stage[] {
  return tracks.flatMap((track) =>
    metas
      .filter((m) => m.trackId === track.id)
      .map((meta, i) => ({
        ...meta,
        position: i + 1,
        lessons: lessons.filter((l) => l.stageId === meta.id).sort((a, b) => a.session - b.session),
      })),
  );
}

export const stagesOfTrack = (stages: readonly Stage[], trackId: TrackId) => stages.filter((s) => s.trackId === trackId);

/** Finished lessons out of the lessons that exist in this track (coming-soon stages add nothing) */
export function trackProgress(stages: readonly Stage[], trackId: TrackId, isDone: (lessonId: string) => boolean) {
  const lessons = stagesOfTrack(stages, trackId).flatMap((s) => s.lessons);
  return { done: lessons.filter((l) => isDone(l.id)).length, total: lessons.length };
}

/** Structure mistakes (empty list = fine). Checked by tests and, in development, by the registry. */
export function validateStructure(
  metas: readonly StageMeta[],
  tracks: readonly Track[],
  lessons: readonly Lesson[],
  order: readonly string[],
): string[] {
  const p: string[] = [];
  const trackIds = new Set(tracks.map((t) => t.id));
  if (trackIds.size !== tracks.length) p.push("duplicate track id");
  const stageIds = new Set<string>();
  for (const m of metas) {
    if (stageIds.has(m.id)) p.push(`duplicate stage id "${m.id}"`);
    stageIds.add(m.id);
    if (!trackIds.has(m.trackId)) p.push(`${m.id}: unknown trackId "${m.trackId}"`);
  }
  const lessonIds = new Set<string>();
  for (const l of lessons) {
    if (lessonIds.has(l.id)) p.push(`duplicate lesson id "${l.id}"`);
    lessonIds.add(l.id);
    if (!stageIds.has(l.stageId)) p.push(`${l.id}: unknown stageId "${l.stageId}"`);
  }
  const seen = new Set<string>();
  for (const id of order) {
    if (seen.has(id)) p.push(`recommendedOrder: "${id}" appears twice`);
    seen.add(id);
    if (!lessonIds.has(id)) p.push(`recommendedOrder: unknown lesson "${id}"`);
  }
  for (const id of lessonIds) if (!seen.has(id)) p.push(`recommendedOrder: lesson "${id}" is missing`);
  return p;
}

// ---------- Lesson content checks ----------

const range = (d: Duration) => (typeof d === "number" ? { min: d, max: d } : d);

/** Sum of the sections' minimum and maximum durations */
export function sectionDurationTotal(lesson: Lesson): { min: number; max: number } {
  return lesson.sections.reduce((t, s) => ({ min: t.min + range(s.duration).min, max: t.max + range(s.duration).max }), { min: 0, max: 0 });
}

/** null when the sections add up exactly to the lesson's declared duration */
export function durationMismatch(lesson: Lesson): string | null {
  const sum = sectionDurationTotal(lesson);
  const declared = range(lesson.duration);
  return sum.min === declared.min && sum.max === declared.max
    ? null
    : `${lesson.id}: sections add up to ${sum.min}-${sum.max} min, lesson says ${declared.min}-${declared.max}`;
}

/** Ids a lesson may refer to: tab exercises (?exercise=), rhythm patterns (rhythm block, ?pattern=) and backing tracks (/backing?track=) */
export type ContentRefs = { exerciseIds: ReadonlySet<string>; rhythmIds: ReadonlySet<string>; backingIds: ReadonlySet<string> };

/** Mistakes inside lessons (empty = fine): criteria, fretboard ranges, and references to exercises / patterns / backing tracks */
export function lessonContentProblems(lessons: readonly Lesson[], refs: ContentRefs): string[] {
  const p: string[] = [];
  for (const l of lessons) {
    const ids = l.completion.criteria.map((c) => c.id);
    if (new Set(ids).size !== ids.length) p.push(`${l.id}: duplicate criterion id`);
    if (l.completion.minRequired > ids.length) p.push(`${l.id}: minRequired > criteria`);
    for (const s of l.sections) {
      for (const b of s.blocks) {
        const at = `${l.id}/${s.id}`;
        if (b.type === "fretboard") {
          const max = b.frets ?? 12;
          for (const n of b.highlightedNotes)
            if (n.string < 1 || n.string > 6 || n.fret < 0 || n.fret > max) p.push(`${at}: fretboard note out of range (string ${n.string}, fret ${n.fret})`);
        }
        if (b.type === "rhythm" && !refs.rhythmIds.has(b.patternId)) p.push(`${at}: unknown rhythm pattern "${b.patternId}"`);
        if (b.type === "link" && b.to.startsWith("/practice")) {
          const q = new URLSearchParams(b.to.split("?")[1] ?? "");
          const ex = q.get("exercise");
          const pat = q.get("pattern");
          if (ex !== null && !refs.exerciseIds.has(ex)) p.push(`${at}: link to unknown exercise "${ex}"`);
          if (pat !== null && !refs.rhythmIds.has(pat)) p.push(`${at}: link to unknown rhythm pattern "${pat}"`);
        }
        if (b.type === "link") {
          const track = backingTrackIdOf(b.to);
          if (track !== null && !refs.backingIds.has(track)) p.push(`${at}: link to unknown backing track "${track}"`);
        }
      }
    }
  }
  return p;
}

/** What is ready, for texts like «فعلاً ۹ درس در ۶ مرحله آماده است» (built from data so they never go stale) */
export function readiness(stages: readonly Stage[]) {
  const ready = stages.filter((s) => s.lessons.length > 0);
  return {
    readyStages: ready,
    lessonCount: ready.reduce((n, s) => n + s.lessons.length, 0),
    totalStages: stages.length,
    comingSoon: stages.length - ready.length,
  };
}

/**
 * Splits a track's stages for display: the trailing run of stages with no lessons (two or more)
 * becomes `upcoming` (shown collapsed as a roadmap), so a track doesn't end in a long list of
 * «به‌زودی» cards. A single empty stage, or one between ready stages, stays in place.
 */
export function splitUpcoming<T extends { lessons: readonly unknown[] }>(trackStages: readonly T[]): { shown: T[]; upcoming: T[] } {
  let cut = trackStages.length;
  while (cut > 0 && trackStages[cut - 1]!.lessons.length === 0) cut--;
  if (trackStages.length - cut < 2) return { shown: [...trackStages], upcoming: [] };
  return { shown: trackStages.slice(0, cut), upcoming: trackStages.slice(cut) };
}
