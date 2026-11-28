import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import type { StringNumber } from "@bg/shared";
import { noteAt } from "@/lib/music";
import {
  accuracy,
  allPositions,
  answerOptions,
  availableNames,
  candidatePositions,
  isCorrectName,
  isCorrectPosition,
  missedNotes,
  nextQuestion,
  pickNext,
  positionsOf,
  type Question,
} from "./logic";
import { isNoteFinderSettings } from "./settings";
import { isRhythmSettings } from "../rhythmSettings";

/** Deterministic pseudo-random numbers */
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe("note finder: correct places come from noteAt", () => {
  it("A on all strings, frets 0-5: four places", () => {
    assert.deepEqual(positionsOf("A", [6, 5, 4, 3, 2, 1]), [
      { string: 6, fret: 5 },
      { string: 5, fret: 0 },
      { string: 3, fret: 2 },
      { string: 1, fret: 5 },
    ]);
  });
  it("E: string 6 open, string 4 fret 2, string 2 fret 5, string 1 open", () => {
    assert.deepEqual(positionsOf("E", [6, 5, 4, 3, 2, 1]), [
      { string: 6, fret: 0 },
      { string: 4, fret: 2 },
      { string: 2, fret: 5 },
      { string: 1, fret: 0 },
    ]);
  });
  it("only the selected strings count", () => {
    assert.deepEqual(positionsOf("A", [6, 1]), [
      { string: 6, fret: 5 },
      { string: 1, fret: 5 },
    ]);
    assert.deepEqual(positionsOf("C", [6, 1]), []);
  });
  it("every listed place really is that note", () => {
    for (const p of allPositions([6, 5, 4, 3, 2, 1])) {
      assert.ok(positionsOf(noteAt(p.string, p.fret), [p.string]).some((x) => x.fret === p.fret));
    }
  });
});

describe("note finder: question pool with filters", () => {
  it("strings 6 and 1, naturals only: E F G A (no sharps, nothing that isn't there)", () => {
    assert.deepEqual(availableNames([6, 1], true), ["A", "E", "F", "G"]);
  });
  it("strings 6 and 1 with sharps adds F# and G#", () => {
    assert.deepEqual(availableNames([6, 1], false), ["A", "E", "F", "F#", "G", "G#"]);
  });
  it("all strings, naturals: all seven", () => {
    assert.deepEqual(availableNames([6, 5, 4, 3, 2, 1], true), ["A", "B", "C", "D", "E", "F", "G"]);
  });
  it("place questions: naturals only skip sharp positions", () => {
    const ps = candidatePositions([5], true);
    assert.deepEqual(
      ps.map((p) => p.fret),
      [0, 2, 3, 5],
    );
    assert.equal(candidatePositions([5], false).length, 6);
  });
  it("answer buttons: 7 without sharps, 12 with", () => {
    assert.equal(answerOptions(true).length, 7);
    assert.equal(answerOptions(false).length, 12);
  });
});

describe("note finder: no repeat in a row", () => {
  it("pickNext never returns the previous item when there is a choice", () => {
    const rng = seeded(7);
    let prev: string | undefined;
    for (let i = 0; i < 500; i++) {
      const x = pickNext(["A", "E", "F", "G"], prev, rng)!;
      assert.notEqual(x, prev);
      prev = x;
    }
  });
  it("a pool of one is allowed to repeat; an empty pool gives nothing", () => {
    assert.equal(pickNext(["A"], "A", Math.random), "A");
    assert.equal(pickNext([], undefined, Math.random), undefined);
  });
  for (const mode of ["name-to-place", "place-to-name", "guitar"] as const) {
    it(`${mode}: 300 questions, never the same twice in a row, always inside the filters`, () => {
      const strings: StringNumber[] = [5, 4];
      const setup = { mode, strings, naturalOnly: true };
      const rng = seeded(3);
      let prev: Question | undefined;
      for (let i = 0; i < 300; i++) {
        const q = nextQuestion(setup, prev, rng)!;
        if (q.kind === "name") {
          assert.ok(availableNames(strings, true).includes(q.note));
          if (prev?.kind === "name") assert.notEqual(q.note, prev.note);
        } else {
          assert.ok(strings.includes(q.position.string) && q.position.fret <= 5);
          assert.ok(!noteAt(q.position.string, q.position.fret).includes("#"));
          if (prev?.kind === "place") assert.ok(q.position.string !== prev.position.string || q.position.fret !== prev.position.fret);
        }
        prev = q;
      }
    });
  }
});

describe("note finder: answers and accuracy", () => {
  it("checks taps and names", () => {
    const q: Question = { kind: "name", note: "A" };
    assert.equal(isCorrectPosition(q, { string: 5, fret: 0 }), true);
    assert.equal(isCorrectPosition(q, { string: 5, fret: 1 }), false);
    const p: Question = { kind: "place", position: { string: 1, fret: 3 } };
    assert.equal(isCorrectName(p, "G"), true);
    assert.equal(isCorrectName(p, "A"), false);
  });
  it("accuracy and missed notes", () => {
    const r = [
      { note: "A" as const, correct: true },
      { note: "F" as const, correct: false },
      { note: "G" as const, correct: true },
      { note: "F" as const, correct: false },
    ];
    assert.deepEqual(accuracy(r), { correct: 2, total: 4, percent: 50 });
    assert.deepEqual(missedNotes(r), ["F"]);
    assert.deepEqual(accuracy([]), { correct: 0, total: 0, percent: 0 });
    assert.equal(accuracy([{ note: "A", correct: true }, { note: "B", correct: true }, { note: "C", correct: false }]).percent, 67);
  });
});

describe("stored settings shape (backup)", () => {
  it("note finder", () => {
    const ok = { mode: "guitar", strings: [6, 1], naturalOnly: true, roundLength: 20, best: { guitar: 80 } };
    assert.equal(isNoteFinderSettings(ok), true);
    assert.equal(isNoteFinderSettings({ ...ok, strings: [] }), false);
    assert.equal(isNoteFinderSettings({ ...ok, strings: [7] }), false);
    assert.equal(isNoteFinderSettings({ ...ok, roundLength: 15 }), false);
    assert.equal(isNoteFinderSettings({ ...ok, best: { guitar: 101 } }), false);
    assert.equal(isNoteFinderSettings({ ...ok, mode: "x" }), false);
  });
  it("rhythm player", () => {
    const ok = { selectedId: "rhythm-quarter", bpmById: { "rhythm-quarter": 70 }, hitSound: true, loop: false, countIn: true };
    assert.equal(isRhythmSettings(ok), true);
    assert.equal(isRhythmSettings({ ...ok, selectedId: null }), true);
    assert.equal(isRhythmSettings({ ...ok, bpmById: { x: "70" } }), false);
    assert.equal(isRhythmSettings({ ...ok, countIn: 1 }), false);
  });
});
