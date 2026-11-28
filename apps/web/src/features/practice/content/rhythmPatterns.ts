import type { RhythmPattern } from "@bg/shared";
import { validateRhythm } from "@/lib/practice/rhythm";

/**
 * Rhythm pattern registry.
 * To add a pattern: create a file in rhythms/ with `export default pattern`. It is picked up
 * automatically and validated here; an invalid pattern is not shown (error in the console / dev panel).
 */
const modules = import.meta.glob<{ default: RhythmPattern }>("./rhythms/*.ts", { eager: true });

export type RhythmProblem = { file: string; id: string; problems: string[] };

/** Display order: the order the timing lessons teach them. Unknown ids go last (never hidden). */
export const RHYTHM_ORDER = [
  "rhythm-quarter",
  "rhythm-half-whole",
  "rhythm-eighth",
  "rhythm-mixed",
  "rhythm-rests",
  "rhythm-triplets",
  "rhythm-shuffle-feel",
  "rhythm-sixteenth",
  "rhythm-waltz",
];
const rank = (id: string) => {
  const i = RHYTHM_ORDER.indexOf(id);
  return i === -1 ? RHYTHM_ORDER.length : i;
};

const problems: RhythmProblem[] = [];
const valid: RhythmPattern[] = [];
const seen = new Set<string>();

for (const [file, mod] of Object.entries(modules)) {
  const p = mod.default;
  const list = p ? validateRhythm(p) : ["file has no default export"];
  if (p && seen.has(p.id)) list.push(`duplicate id "${p.id}"`);
  if (list.length) {
    problems.push({ file, id: p?.id ?? "?", problems: list });
    continue;
  }
  seen.add(p.id);
  valid.push(p);
}

if (problems.length) {
  console.error(
    "[rhythms] invalid content:\n" + problems.map((p) => `  ${p.file} (${p.id}):\n    - ${p.problems.join("\n    - ")}`).join("\n"),
  );
}

export const rhythmPatterns: RhythmPattern[] = valid.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
export const rhythmProblems: readonly RhythmProblem[] = problems;

const byId = new Map(rhythmPatterns.map((p) => [p.id, p]));
export const getRhythm = (id: string | null | undefined) => (id ? byId.get(id) : undefined);
