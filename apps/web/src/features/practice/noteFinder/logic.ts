/**
 * Note finder logic (frets 0 to 5). Pure: no React, DOM, audio or storage, so it is unit-tested.
 * Note names use the internal "#" spelling; displayNoteName() turns them into ♯ for people.
 */
import type { FretPosition, NoteName, StringNumber } from "@bg/shared";
import { isNatural, noteAt } from "@/lib/music";

/**
 * name-to-place: a note name is shown, tap where it is on the neck.
 * place-to-name: a dot is lit, pick its name.
 * guitar: a note name is shown, find it on your own guitar and say whether you did.
 */
export type FinderMode = "name-to-place" | "place-to-name" | "guitar";
export const FINDER_MODES: readonly FinderMode[] = ["name-to-place", "place-to-name", "guitar"];

export const FINDER_MAX_FRET = 5;
export const ALL_STRINGS: readonly StringNumber[] = [6, 5, 4, 3, 2, 1];
export const ROUND_LENGTHS = [10, 20] as const;
export type RoundLength = (typeof ROUND_LENGTHS)[number];

/** Answer buttons, in musical-alphabet order from A: 7 naturals, or all 12 with sharps */
const FROM_A: readonly NoteName[] = ["A", "A#", "B", "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#"];

export const answerOptions = (naturalOnly: boolean): NoteName[] => FROM_A.filter((n) => !naturalOnly || isNatural(n));

/** Every position on the given strings, frets 0..maxFret */
export function allPositions(strings: readonly StringNumber[], maxFret = FINDER_MAX_FRET): FretPosition[] {
  return strings.flatMap((string) => Array.from({ length: maxFret + 1 }, (_, fret) => ({ string, fret })));
}

/** Where a note is on the given strings (frets 0..maxFret), computed with noteAt */
export function positionsOf(note: NoteName, strings: readonly StringNumber[], maxFret = FINDER_MAX_FRET): FretPosition[] {
  return allPositions(strings, maxFret).filter((p) => noteAt(p.string, p.fret) === note);
}

/** Note names that exist on the given strings within frets 0..maxFret (optionally naturals only), in A-to-G# order */
export function availableNames(strings: readonly StringNumber[], naturalOnly: boolean, maxFret = FINDER_MAX_FRET): NoteName[] {
  const present = new Set(allPositions(strings, maxFret).map((p) => noteAt(p.string, p.fret)));
  return answerOptions(naturalOnly).filter((n) => present.has(n));
}

/** Positions that can be asked in place-to-name mode (optionally only those with a natural note) */
export function candidatePositions(strings: readonly StringNumber[], naturalOnly: boolean, maxFret = FINDER_MAX_FRET): FretPosition[] {
  return allPositions(strings, maxFret).filter((p) => !naturalOnly || isNatural(noteAt(p.string, p.fret)));
}

export const samePosition = (a: FretPosition, b: FretPosition) => a.string === b.string && a.fret === b.fret;

/** Random number in [0, 1); injectable so tests are deterministic */
export type Rng = () => number;

/** Random item from the pool, never equal to the previous one (unless the pool has only that one) */
export function pickNext<T>(pool: readonly T[], previous: T | undefined, rng: Rng, same: (a: T, b: T) => boolean = Object.is): T | undefined {
  if (pool.length === 0) return undefined;
  const choices = previous === undefined || pool.length === 1 ? pool : pool.filter((x) => !same(x, previous));
  const from = choices.length ? choices : pool;
  return from[Math.min(from.length - 1, Math.floor(rng() * from.length))];
}

export type Question = { kind: "name"; note: NoteName } | { kind: "place"; position: FretPosition };

export type FinderSetup = { mode: FinderMode; strings: readonly StringNumber[]; naturalOnly: boolean };

/** Next question for the setup, never the same as the previous one in a row */
export function nextQuestion(setup: FinderSetup, previous: Question | undefined, rng: Rng): Question | undefined {
  if (setup.mode === "place-to-name") {
    const prev = previous?.kind === "place" ? previous.position : undefined;
    const position = pickNext(candidatePositions(setup.strings, setup.naturalOnly), prev, rng, samePosition);
    return position && { kind: "place", position };
  }
  const prev = previous?.kind === "name" ? previous.note : undefined;
  const note = pickNext(availableNames(setup.strings, setup.naturalOnly), prev, rng);
  return note && { kind: "name", note };
}

/** The note a question is about */
export const questionNote = (q: Question): NoteName => (q.kind === "name" ? q.note : noteAt(q.position.string, q.position.fret));

/** Correct answers for a question: positions (name questions) or the single name (place questions) */
export function isCorrectPosition(q: Question, p: FretPosition): boolean {
  return q.kind === "name" && noteAt(p.string, p.fret) === q.note;
}
export const isCorrectName = (q: Question, name: NoteName) => questionNote(q) === name;

export type QuestionResult = { note: NoteName; correct: boolean };

/** Accuracy of a round: correct / total and a rounded percentage (0 when empty) */
export function accuracy(results: readonly QuestionResult[]): { correct: number; total: number; percent: number } {
  const correct = results.filter((r) => r.correct).length;
  const total = results.length;
  return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

/** Notes answered wrong in a round, each once, in the order they were first missed */
export function missedNotes(results: readonly QuestionResult[]): NoteName[] {
  return [...new Set(results.filter((r) => !r.correct).map((r) => r.note))];
}
