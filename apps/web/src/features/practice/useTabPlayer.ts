import { useMemo } from "react";
import type { TabExercise } from "@bg/shared";
import { playPluck } from "@/lib/audio/pluck";
import { frequencyAt } from "@/lib/music";
import { exerciseLengthBeats, notesStartingAt, pitchPlan, requiredSubdivisions, type PlayConfig } from "@/lib/practice";
import { usePlayerEngine } from "./usePlayerEngine";

export type { PlayerView } from "./usePlayerEngine";

type Options = { bpm: number; sound: boolean; loop: boolean; /** Manual display offset (ms) */ visualOffsetMs?: number };

/**
 * Plays a tab exercise on the shared player engine (usePlayerEngine).
 * Note sounds are scheduled on the same audio clock as the ticks.
 */
export function useTabPlayer(exercise: TabExercise, { bpm, sound, loop, visualOffsetMs = 0 }: Options) {
  const config: PlayConfig = useMemo(
    () => ({
      beatsPerBar: exercise.beatsPerBar,
      totalBeats: exerciseLengthBeats(exercise),
      subdivisions: requiredSubdivisions(exercise.notes) ?? 1,
      loop,
    }),
    [exercise, loop],
  );

  const engine = usePlayerEngine(config, {
    bpm,
    visualOffsetMs,
    resetKey: exercise.id,
    // Note sounds: scheduled at the exact audio-clock time of the tick
    onScheduleTick: (pos, e) => {
      if (!sound) return;
      for (const n of notesStartingAt(exercise.notes, pos.beatPos)) {
        const length = n.durationBeats * e.secondsPerTick * config.subdivisions;
        playPluck(frequencyAt(n.string, n.fret), {
          at: e.time,
          duration: Math.min(Math.max(length * 1.3, 0.4), 2),
          pitch: n.bend || n.vibrato ? pitchPlan(n, length) : undefined,
        });
      }
    },
  });

  return { ...engine, config };
}
