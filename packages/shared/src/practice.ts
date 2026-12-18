import type { StringNumber } from "./music";

export type Finger = 1 | 2 | 3 | 4;

/** Bend size in whole steps (tab labels): 0.25 = ¼ (blues curl), 0.5 = ½, 1 = full, 1.5 = 1½ */
export type BendSteps = 0.25 | 0.5 | 1 | 1.5;

export type TabBend = {
  steps: BendSteps;
  /** Let the string back down to the fretted pitch before the note ends (bend and release) */
  release?: boolean;
};

export type TabNote = {
  /** Start position in beats from the beginning of the exercise (0-based); may be fractional, e.g. 1.5 */
  beat: number;
  string: StringNumber;
  /** 0 = open string */
  fret: number;
  /** Left-hand finger; omit for open strings */
  finger?: Finger;
  durationBeats: number;
  /** Picked at `fret`, then bent up (the tab shows `fret` with an arrow) */
  bend?: TabBend;
  /** Vibrato over the note (after the bend, if both) */
  vibrato?: boolean;
};

export type TabExercise = {
  /** Stable and unique; used in URLs and storage */
  id: string;
  title: string;
  description?: string;
  bpmDefault: number;
  beatsPerBar: number;
  bars: number;
  notes: TabNote[];
};

/** Slots (equal parts) per beat in a rhythm pattern: 1 = quarters, 2 = eighths, 3 = triplets, 4 = sixteenths */
export type SlotsPerBeat = 1 | 2 | 3 | 4;

/**
 * A rhythm to count and play (no pitches). Time is counted in whole slots only, so there are no
 * fractional positions: slot index = beat × slotsPerBeat + part, from 0 at the start of the pattern.
 */
export type RhythmPattern = {
  /** Stable and unique; used in URLs, lessons ("rhythm" block) and storage */
  id: string;
  title: string;
  description?: string;
  bpmDefault: number;
  /** 2 to 7 */
  beatsPerBar: number;
  bars: number;
  slotsPerBeat: SlotsPerBeat;
  /** Slots that are played: integers, ascending, no repeats, each < bars × beatsPerBar × slotsPerBeat */
  hits: number[];
};
