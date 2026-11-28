/**
 * Builders for the "notes up to fret 5" exercises (foundation track). Kept outside exercises/
 * because that folder is globbed: every file there must be one exercise.
 */
import type { Finger, StringNumber, TabExercise, TabNote } from "@bg/shared";
import { faNum } from "@/lib/format";

/** Finger for frets 0 to 5 in first position: fret 1-4 = same finger, fret 5 = finger 4 (stretch), open = none */
export function fingerForFret(fret: number): Finger | undefined {
  if (fret === 0) return undefined;
  return (fret >= 4 ? 4 : fret) as Finger;
}

const note = (beat: number, string: StringNumber, fret: number, withFinger: boolean): TabNote => {
  const finger = withFinger ? fingerForFret(fret) : undefined;
  return { beat, string, fret, ...(finger ? { finger } : {}), durationBeats: 1 };
};

/** Frets 0→5 (beats 0-5), then 4→0 (beats 6-10); beat 11 is silent. 11 notes over 3 bars of 4/4. */
export function stringRunExercise(string: StringNumber): TabExercise {
  const up = [0, 1, 2, 3, 4, 5].map((f, i) => note(i, string, f, true));
  const down = [0, 1, 2, 3, 4].map((j) => note(6 + j, string, 4 - j, true));
  return {
    id: `notes-string-${string}`,
    title: `سیم ${faNum(string)}: فرت ۰ تا ۵ و برگشت`,
    description: "هر نت را هنگام زدن بلند اسم ببر. بالا برو تا فرت ۵ و برگرد.",
    bpmDefault: 50,
    beatsPerBar: 4,
    bars: 3,
    notes: [...up, ...down],
  };
}

/** One note in several places: positions [string, fret] by beat (one per beat), no fingers */
export function findNoteExercise(
  id: string,
  title: string,
  description: string,
  positions: readonly (readonly [StringNumber, number])[],
): TabExercise {
  return {
    id,
    title,
    description,
    bpmDefault: 50,
    beatsPerBar: 4,
    bars: 2,
    notes: positions.map(([s, f], beat) => note(beat, s, f, false)),
  };
}
