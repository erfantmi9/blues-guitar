import { useCallback } from "react";
import type { StringNumber } from "@bg/shared";
import { defineKey, useStoredValue } from "@/lib/storage";
import { ALL_STRINGS, FINDER_MODES, ROUND_LENGTHS, type FinderMode, type RoundLength } from "./logic";

export type NoteFinderSettings = {
  mode: FinderMode;
  /** Strings to ask about (at least one) */
  strings: StringNumber[];
  naturalOnly: boolean;
  roundLength: RoundLength;
  /** Best accuracy (percent, 0-100) of a finished round, per mode */
  best: Partial<Record<FinderMode, number>>;
};

const key = defineKey<NoteFinderSettings>("practice:notes", {
  version: 1,
  fallback: { mode: "name-to-place", strings: [...ALL_STRINGS], naturalOnly: true, roundLength: 10, best: {} },
});

/** Shape check for backups and for values read back from storage */
export function isNoteFinderSettings(x: unknown): x is NoteFinderSettings {
  if (!x || typeof x !== "object") return false;
  const v = x as Record<string, unknown>;
  return (
    FINDER_MODES.includes(v.mode as FinderMode) &&
    Array.isArray(v.strings) &&
    v.strings.length > 0 &&
    v.strings.every((s) => ALL_STRINGS.includes(s as StringNumber)) &&
    typeof v.naturalOnly === "boolean" &&
    ROUND_LENGTHS.includes(v.roundLength as RoundLength) &&
    !!v.best &&
    typeof v.best === "object" &&
    Object.entries(v.best as object).every(
      ([m, p]) => FINDER_MODES.includes(m as FinderMode) && typeof p === "number" && Number.isInteger(p) && p >= 0 && p <= 100,
    )
  );
}

export function useNoteFinderSettings() {
  const [settings, set] = useStoredValue(key);
  return {
    settings,
    setMode: useCallback((mode: FinderMode) => set((s) => ({ ...s, mode })), [set]),
    /** Toggle one string; the last selected string can't be turned off */
    toggleString: useCallback(
      (string: StringNumber) =>
        set((s) => {
          const on = s.strings.includes(string);
          if (on && s.strings.length === 1) return s;
          const strings = on ? s.strings.filter((x) => x !== string) : [...s.strings, string];
          return { ...s, strings: ALL_STRINGS.filter((x) => strings.includes(x)) };
        }),
      [set],
    ),
    setNaturalOnly: useCallback((naturalOnly: boolean) => set((s) => ({ ...s, naturalOnly })), [set]),
    setRoundLength: useCallback((roundLength: RoundLength) => set((s) => ({ ...s, roundLength })), [set]),
    /** Keeps the higher of the stored best and this round's percentage */
    recordRound: useCallback(
      (mode: FinderMode, percent: number) =>
        set((s) => ({ ...s, best: { ...s.best, [mode]: Math.max(s.best[mode] ?? 0, Math.round(percent)) } })),
      [set],
    ),
  };
}

/** For backup/restore (features/settings) */
export { key as noteFinderSettingsKey };
