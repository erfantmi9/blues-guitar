/**
 * Bends and vibrato on tab notes: labels, validation and the pitch curve the sound follows.
 * Pure (no React, DOM or Web Audio); tested in articulation.test.ts.
 */
import type { BendSteps, TabNote } from "@bg/shared";

export const BEND_STEPS: readonly BendSteps[] = [0.25, 0.5, 1, 1.5];

/** Standard tab label above the bend arrow */
export function bendLabel(steps: BendSteps): string {
  switch (steps) {
    case 0.25:
      return "¼";
    case 0.5:
      return "½";
    case 1:
      return "full";
    case 1.5:
      return "1½";
  }
}

/** Bend size in semitones (1 whole step = 2 semitones) */
export const bendSemitones = (steps: BendSteps) => steps * 2;

/** Problems with a note's bend / vibrato (empty = fine). Used by validateExercise. */
export function articulationProblems(n: TabNote): string[] {
  const p: string[] = [];
  if (n.bend) {
    if (!BEND_STEPS.includes(n.bend.steps)) p.push(`bend steps must be one of ${BEND_STEPS.join(", ")} (${n.bend.steps})`);
    if (n.fret === 0) p.push("an open string can't be bent");
  }
  if (n.vibrato !== undefined && n.vibrato !== true) p.push("vibrato must be true or left out");
  if (n.vibrato && n.fret === 0) p.push("an open string can't have vibrato");
  return p;
}

/** One point of the pitch curve: `time` in seconds after the pick, `cents` above the fretted pitch */
export type PitchPoint = { time: number; cents: number };

export type PitchPlan = {
  /** Points to ramp linearly between; empty = the pitch never moves (apart from vibrato) */
  points: PitchPoint[];
  /** Vibrato from `start` seconds after the pick, ± `depthCents` at `rate` Hz; null = none */
  vibrato: { start: number; depthCents: number; rate: number } | null;
};

/** How far vibrato moves the pitch either way (a gentle, controlled blues vibrato) and how fast */
export const VIBRATO_DEPTH_CENTS = 30;
export const VIBRATO_RATE_HZ = 5.5;
/** Vibrato is left out if less than this much of the note remains once the pitch settles (about one wave) */
export const VIBRATO_MIN_SECONDS = 0.15;

/**
 * The pitch curve of a note lasting `lengthSeconds` (its musical length at the current tempo):
 * - bend: a short pick attack at the fretted pitch, then up to the target over at most 0.25 s;
 * - release: held, then back down from the middle of the note, ending before the note does;
 * - vibrato: starts once the pitch has settled (after the bend, or after the release), if enough of the note is left.
 * Every time is within [0, lengthSeconds] and the points are in order.
 */
export function pitchPlan(n: Pick<TabNote, "bend" | "vibrato">, lengthSeconds: number): PitchPlan {
  const L = Math.max(lengthSeconds, 0.05);
  const points: PitchPoint[] = [];
  let settled = Math.min(0.15, L * 0.25); // vibrato start on a plain note

  if (n.bend) {
    const cents = bendSemitones(n.bend.steps) * 100;
    const start = Math.min(0.06, L * 0.1);
    const rise = Math.min(0.25, L * 0.3);
    points.push({ time: start, cents: 0 }, { time: start + rise, cents });
    settled = start + rise;
    if (n.bend.release) {
      const down = Math.max(start + rise, L * 0.55);
      const back = Math.min(L * 0.95, down + rise);
      points.push({ time: down, cents }, { time: back, cents: 0 });
      settled = back;
    }
  }

  const vibrato = n.vibrato && L - settled >= VIBRATO_MIN_SECONDS ? { start: settled, depthCents: VIBRATO_DEPTH_CENTS, rate: VIBRATO_RATE_HZ } : null;
  return { points, vibrato };
}
