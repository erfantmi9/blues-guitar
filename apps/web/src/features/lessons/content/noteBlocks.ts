/**
 * Lesson blocks for the "notes up to fret 5" lessons, built from noteAt (never typed by hand), so a
 * table or neck can't disagree with the music logic. Kept outside lessons/ (that folder is globbed).
 */
import type { ContentBlock, HighlightedNote, NoteName, StringNumber } from "@bg/shared";
import { faNum } from "@/lib/format";
import { displayNoteName, noteAt, noteNameFromMidi } from "@/lib/music";

export const NOTES_MAX_FRET = 5;
const FRETS = Array.from({ length: NOTES_MAX_FRET + 1 }, (_, f) => f);

/** Note names of one string, frets 0..5, as shown to people (♯) */
export const stringNoteNames = (s: StringNumber): string[] => FRETS.map((f) => displayNoteName(noteAt(s, f)));

/**
 * Table: one row per string, one column per fret (0..5), note names in backticks (LTR). Compact
 * headers (fret numbers only, explained by the caption) so 7 columns fit a phone.
 */
export function notesTable(strings: readonly StringNumber[], caption = "نت‌های فرت ۰ تا ۵ (ستون‌ها شماره‌ی فرت‌اند)"): ContentBlock {
  return {
    type: "table",
    caption,
    columns: ["سیم", ...FRETS.map((f) => faNum(f))],
    rows: strings.map((s) => [`سیم ${faNum(s)}`, ...stringNoteNames(s).map((n) => `\`${n}\``)]),
  };
}

/** Neck with frets 0..5 and every note of the given strings, names shown */
export function stringsFretboard(strings: readonly StringNumber[], caption?: string): ContentBlock {
  const highlightedNotes: HighlightedNote[] = strings.flatMap((string) => FRETS.map((fret) => ({ string, fret })));
  return { type: "fretboard", frets: NOTES_MAX_FRET, showNoteNames: true, highlightedNotes, ...(caption ? { caption } : {}) };
}

/** Every place of one note on frets 0..5 (all six strings) */
export function placesOf(note: NoteName): { string: StringNumber; fret: number }[] {
  const out: { string: StringNumber; fret: number }[] = [];
  for (const string of [6, 5, 4, 3, 2, 1] as StringNumber[]) for (const fret of FRETS) if (noteAt(string, fret) === note) out.push({ string, fret });
  return out;
}

/** Neck with every place of one note on frets 0..5, as roots (variant=root), names shown */
export function noteFretboard(note: NoteName, caption?: string): ContentBlock {
  return {
    type: "fretboard",
    frets: NOTES_MAX_FRET,
    showNoteNames: true,
    highlightedNotes: placesOf(note).map((p) => ({ ...p, variant: "root" })),
    ...(caption ? { caption } : {}),
  };
}

/** The 12 notes from A upward (one octave), spaced, for a monospace block: A  A♯  B … G♯ */
export function chromaticFromA(): string {
  const A2 = 45; // MIDI of the open A string
  return Array.from({ length: 12 }, (_, i) => displayNoteName(noteNameFromMidi(A2 + i))).join("  ");
}
