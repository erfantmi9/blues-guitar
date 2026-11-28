import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import { displayNoteName, frequencyAt, isNatural, NATURAL_NOTES, noteAt } from "./index";

// Reference values given with the task (frets 0 to 5), written with ♯
const REFERENCE: Record<number, string> = {
  1: "E F F♯ G G♯ A",
  6: "E F F♯ G G♯ A",
  5: "A A♯ B C C♯ D",
  4: "D D♯ E F F♯ G",
  3: "G G♯ A A♯ B C",
  2: "B C C♯ D D♯ E",
};

describe("note names, frets 0 to 5", () => {
  for (const [string, expected] of Object.entries(REFERENCE)) {
    it(`string ${string}: ${expected}`, () => {
      const names = [0, 1, 2, 3, 4, 5].map((f) => displayNoteName(noteAt(Number(string), f)));
      assert.equal(names.join(" "), expected);
    });
  }

  it("display uses ♯, logic keeps #", () => {
    assert.equal(noteAt(1, 2), "F#");
    assert.equal(displayNoteName("F#"), "F♯");
    assert.equal(displayNoteName("A"), "A");
  });

  it("naturals", () => {
    assert.deepEqual([...NATURAL_NOTES], ["A", "B", "C", "D", "E", "F", "G"]);
    assert.equal(isNatural("C#"), false);
    assert.equal(isNatural("C"), true);
  });
});

describe("same pitch in two places (notes-find exercises)", () => {
  const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  it("string 6 fret 5 = string 5 open ≈ 110Hz", () => {
    assert.ok(close(frequencyAt(6, 5), frequencyAt(5, 0)));
    assert.ok(Math.abs(frequencyAt(5, 0) - 110) < 1e-6);
  });
  it("string 2 fret 5 = string 1 open", () => {
    assert.ok(close(frequencyAt(2, 5), frequencyAt(1, 0)));
  });
});
