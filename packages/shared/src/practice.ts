import type { StringNumber } from "./music";

export type Finger = 1 | 2 | 3 | 4;

export type TabNote = {
  /** Start position in beats from the beginning of the exercise (0-based); may be fractional, e.g. 1.5 */
  beat: number;
  string: StringNumber;
  /** 0 = open string */
  fret: number;
  /** Left-hand finger; omit for open strings */
  finger?: Finger;
  durationBeats: number;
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
