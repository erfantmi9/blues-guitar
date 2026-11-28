import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { TabExercise } from "@bg/shared";
import { frequencyAt, noteAt } from "@/lib/music";
import { requiredSubdivisions, sortNotes, validateExercise } from "@/lib/practice";
import { compareExercises } from "./exerciseOrder";
import { fingerForFret } from "./noteExercises";

const dir = join(dirname(fileURLToPath(import.meta.url)), "exercises");
const all: TabExercise[] = await Promise.all(
  readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .map(async (f) => (await import(pathToFileURL(join(dir, f)).href)).default),
);
const byId = new Map(all.map((e) => [e.id, e]));

describe("notes-string-{1..6}", () => {
  for (const s of [6, 5, 4, 3, 2, 1] as const) {
    it(`string ${s}: valid, 11 notes, frets 0→5→0, beat 11 silent`, () => {
      const ex = byId.get(`notes-string-${s}`)!;
      assert.ok(ex, `missing notes-string-${s}`);
      assert.deepEqual(validateExercise(ex), []);
      assert.equal(ex.title, `سیم ${"۰۱۲۳۴۵۶"[s]}: فرت ۰ تا ۵ و برگشت`);
      assert.equal(ex.description, "هر نت را هنگام زدن بلند اسم ببر. بالا برو تا فرت ۵ و برگرد.");
      assert.deepEqual([ex.bpmDefault, ex.beatsPerBar, ex.bars], [50, 4, 3]);
      const notes = sortNotes(ex.notes);
      assert.equal(notes.length, 11);
      assert.deepEqual(notes.map((n) => n.beat), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      assert.deepEqual(notes.map((n) => n.fret), [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]);
      assert.ok(notes.every((n) => n.string === s && n.durationBeats === 1));
      assert.deepEqual(notes.map((n) => n.finger), [undefined, 1, 2, 3, 4, 4, 4, 3, 2, 1, undefined]);
      assert.equal(requiredSubdivisions(ex.notes), 1);
    });
  }
  it("fingers: fret 1-4 same number, fret 5 = 4, open = none", () => {
    assert.deepEqual([0, 1, 2, 3, 4, 5].map(fingerForFret), [undefined, 1, 2, 3, 4, 4]);
  });
});

describe("notes-find-a / notes-find-e", () => {
  const check = (id: string, note: string, positions: [number, number][]) => {
    const ex = byId.get(id)!;
    assert.ok(ex, `missing ${id}`);
    assert.deepEqual(validateExercise(ex), []);
    assert.deepEqual([ex.bpmDefault, ex.beatsPerBar, ex.bars], [50, 4, 2]);
    const notes = sortNotes(ex.notes);
    assert.deepEqual(notes.map((n) => [n.string, n.fret]), positions);
    assert.deepEqual(notes.map((n) => n.beat), [0, 1, 2, 3, 4, 5, 6, 7]);
    assert.ok(notes.every((n) => n.finger === undefined && n.durationBeats === 1));
    for (const n of notes) assert.equal(noteAt(n.string, n.fret), note, `${id}: string ${n.string} fret ${n.fret}`);
  };
  it("A in four places and back", () =>
    check("notes-find-a", "A", [[6, 5], [5, 0], [3, 2], [1, 5], [1, 5], [3, 2], [5, 0], [6, 5]]));
  it("E in four places and back", () =>
    check("notes-find-e", "E", [[6, 0], [4, 2], [2, 5], [1, 0], [1, 0], [2, 5], [4, 2], [6, 0]]));
  it("titles and descriptions as given", () => {
    assert.equal(byId.get("notes-find-a")!.title, "پیدا کردن A: چهار جا");
    assert.equal(byId.get("notes-find-a")!.description, "هر چهار نت همان A هستند. اولی و دومی هم‌صدا هستند؛ گوش بده.");
    assert.equal(byId.get("notes-find-e")!.title, "پیدا کردن E: چهار جا");
    assert.equal(byId.get("notes-find-e")!.description, "همه E هستند. سومی و چهارمی هم‌صدا هستند.");
  });
  it("first and second A are the same pitch; third and fourth E too", () => {
    assert.ok(Math.abs(frequencyAt(6, 5) - frequencyAt(5, 0)) < 1e-9);
    assert.ok(Math.abs(frequencyAt(2, 5) - frequencyAt(1, 0)) < 1e-9);
  });
});

describe("exercise list order", () => {
  it("follows the lesson order; string runs from 6 to 1; existing default stays first", () => {
    const ids = [...all].sort(compareExercises).map((e) => e.id);
    assert.deepEqual(ids, [
      "s1-open-strings",
      "s1-string1-frets-1-4",
      "s2-alt-picking",
      "s2-spider-5-8",
      "notes-string-6",
      "notes-string-5",
      "notes-string-4",
      "notes-string-3",
      "notes-string-2",
      "notes-string-1",
      "notes-find-a",
      "notes-find-e",
      "s3-am-pent-roots",
      "s3-am-pent-up-down",
      "s4-root-per-bar",
      "s4-shuffle-pairs",
    ]);
  });
  it("an unknown prefix goes last instead of disappearing", () => {
    assert.deepEqual(["zz-new", "s1-a"].map((id) => ({ id })).sort(compareExercises).map((e) => e.id), ["s1-a", "zz-new"]);
  });
});
