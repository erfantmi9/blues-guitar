import { useCallback } from "react";
import { clampRhythmBpm } from "@/lib/practice/rhythm";
import { defineKey, useStoredValue } from "@/lib/storage";

export type RhythmSettings = {
  selectedId: string | null;
  /** Last BPM per pattern */
  bpmById: Record<string, number>;
  /** Sound of the hits (default on); the metronome click on beats always plays */
  hitSound: boolean;
  loop: boolean;
  /** One bar of count-in before the pattern */
  countIn: boolean;
};

const key = defineKey<RhythmSettings>("practice:rhythm", {
  version: 1,
  fallback: { selectedId: null, bpmById: {}, hitSound: true, loop: true, countIn: true },
});

export function isRhythmSettings(x: unknown): x is RhythmSettings {
  if (!x || typeof x !== "object") return false;
  const v = x as Record<string, unknown>;
  return (
    (v.selectedId === null || typeof v.selectedId === "string") &&
    !!v.bpmById &&
    typeof v.bpmById === "object" &&
    Object.values(v.bpmById as object).every((n) => typeof n === "number" && Number.isFinite(n)) &&
    typeof v.hitSound === "boolean" &&
    typeof v.loop === "boolean" &&
    typeof v.countIn === "boolean"
  );
}

export function useRhythmSettings() {
  const [settings, set] = useStoredValue(key);
  return {
    settings,
    select: useCallback((id: string) => set((s) => ({ ...s, selectedId: id })), [set]),
    /** Relative change against the latest stored value (so fast taps aren't lost) */
    stepBpm: useCallback(
      (id: string, delta: number, fallback: number) =>
        set((s) => ({ ...s, bpmById: { ...s.bpmById, [id]: clampRhythmBpm((s.bpmById[id] ?? fallback) + delta) } })),
      [set],
    ),
    resetBpm: useCallback(
      (id: string) =>
        set((s) => {
          const { [id]: _removed, ...rest } = s.bpmById;
          return { ...s, bpmById: rest };
        }),
      [set],
    ),
    setHitSound: useCallback((hitSound: boolean) => set((s) => ({ ...s, hitSound })), [set]),
    setLoop: useCallback((loop: boolean) => set((s) => ({ ...s, loop })), [set]),
    setCountIn: useCallback((countIn: boolean) => set((s) => ({ ...s, countIn })), [set]),
  };
}

/** For backup/restore (features/settings) */
export { key as rhythmSettingsKey };
