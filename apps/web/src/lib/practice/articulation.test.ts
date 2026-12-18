import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import type { TabExercise, TabNote } from "@bg/shared";
import { BEND_STEPS, articulationProblems, bendLabel, bendSemitones, pitchPlan, VIBRATO_DEPTH_CENTS } from "./articulation";
import { validateExercise } from "./index";

const note = (extra: Partial<TabNote> = {}): TabNote => ({ beat: 0, string: 3, fret: 7, finger: 3, durationBeats: 2, ...extra });
const exercise = (notes: TabNote[]): TabExercise => ({ id: "t", title: "t", bpmDefault: 60, beatsPerBar: 4, bars: 1, notes });

describe("bend labels", () => {
  it("uses the standard tab labels", () => {
    assert.deepEqual(BEND_STEPS.map(bendLabel), ["¼", "½", "full", "1½"]);
  });
  it("converts whole steps to semitones", () => {
    assert.deepEqual(BEND_STEPS.map(bendSemitones), [0.5, 1, 2, 3]);
  });
});

describe("articulation validation", () => {
  it("accepts a plain note, a bend, a bend and release, and vibrato", () => {
    assert.deepEqual(articulationProblems(note()), []);
    assert.deepEqual(articulationProblems(note({ bend: { steps: 1 } })), []);
    assert.deepEqual(articulationProblems(note({ bend: { steps: 0.5, release: true }, vibrato: true })), []);
    assert.deepEqual(validateExercise(exercise([note({ bend: { steps: 1 }, vibrato: true })])), []);
  });

  it("rejects an unknown bend size", () => {
    const bad = note({ bend: { steps: 2 as never } });
    assert.equal(articulationProblems(bad).length, 1);
    assert.match(validateExercise(exercise([bad])).join("\n"), /bend steps/);
  });

  it("rejects bends and vibrato on an open string", () => {
    const open = { fret: 0, finger: undefined };
    assert.match(articulationProblems(note({ ...open, bend: { steps: 1 } })).join(), /open string/);
    assert.match(articulationProblems(note({ ...open, vibrato: true })).join(), /open string/);
  });
});

describe("pitch plan", () => {
  const inOrder = (pts: { time: number }[]) => pts.every((p, i) => i === 0 || p.time >= pts[i - 1]!.time);

  it("a plain note never moves", () => {
    assert.deepEqual(pitchPlan(note(), 1), { points: [], vibrato: null });
  });

  it("a full bend picks at the fretted pitch, then rises 200 cents and stays there", () => {
    const { points, vibrato } = pitchPlan(note({ bend: { steps: 1 } }), 1);
    assert.equal(points[0]!.cents, 0);
    assert.ok(points[0]!.time > 0, "a short pick attack before the bend");
    assert.equal(points.at(-1)!.cents, 200);
    assert.ok(points.at(-1)!.time <= 0.35, "reaches pitch quickly");
    assert.equal(vibrato, null);
  });

  it("a bend and release ends at the fretted pitch before the note ends", () => {
    for (const L of [0.2, 0.5, 1, 3]) {
      const { points } = pitchPlan(note({ bend: { steps: 0.5, release: true } }), L);
      assert.deepEqual(points.map((p) => p.cents), [0, 100, 100, 0]);
      assert.ok(inOrder(points), `points in order at ${L}s`);
      assert.ok(points.at(-1)!.time < L, `release ends inside the note at ${L}s`);
    }
  });

  it("a ¼ bend rises a quarter tone (50 cents)", () => {
    assert.equal(pitchPlan(note({ bend: { steps: 0.25 } }), 1).points.at(-1)!.cents, 50);
  });

  it("vibrato starts after the pitch settles: early on a plain note, after the bend on a bent one", () => {
    const plain = pitchPlan(note({ vibrato: true }), 1).vibrato!;
    assert.equal(plain.depthCents, VIBRATO_DEPTH_CENTS);
    assert.ok(plain.start > 0 && plain.start <= 0.15);

    const bent = pitchPlan(note({ bend: { steps: 1 }, vibrato: true }), 1);
    assert.ok(bent.vibrato!.start >= bent.points.at(-1)!.time);

    const released = pitchPlan(note({ bend: { steps: 1, release: true }, vibrato: true }), 2);
    assert.ok(released.vibrato!.start >= released.points.at(-1)!.time);
  });

  it("skips vibrato when the note is too short for it after a bend", () => {
    assert.equal(pitchPlan(note({ bend: { steps: 1, release: true }, vibrato: true }), 0.1).vibrato, null);
  });

  it("keeps every time inside the note, even for very short notes", () => {
    for (const L of [0.05, 0.1, 0.3]) {
      const { points } = pitchPlan(note({ bend: { steps: 1.5, release: true } }), L);
      assert.ok(points.every((p) => p.time >= 0 && p.time <= L), `inside at ${L}s`);
      assert.ok(inOrder(points));
    }
  });
});
