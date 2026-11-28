import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { RhythmPattern } from "@bg/shared";
import { positionFromTick } from "./index";
import { barLabels, beatSyllables, clampRhythmBpm, rhythmPlayConfig, slotAt, totalSlots, validateRhythm } from "./rhythm";

// The same files import.meta.glob registers (features/practice/content/rhythms/*.ts)
const dir = join(dirname(fileURLToPath(import.meta.url)), "../../features/practice/content/rhythms");
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
const patterns: RhythmPattern[] = await Promise.all(files.map(async (f) => (await import(pathToFileURL(join(dir, f)).href)).default));
const byId = new Map(patterns.map((p) => [p.id, p]));
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const base: RhythmPattern = { id: "t", title: "t", bpmDefault: 60, beatsPerBar: 4, bars: 1, slotsPerBeat: 2, hits: [0, 2] };

describe("rhythm validation", () => {
  it("accepts a valid pattern", () => assert.deepEqual(validateRhythm(base), []));
  it("rejects fractional, out-of-range, unsorted and repeated hits", () => {
    assert.match(validateRhythm({ ...base, hits: [0, 1.5] }).join(), /whole slot/);
    assert.match(validateRhythm({ ...base, hits: [0, 8] }).join(), /outside 0\.\.7/);
    assert.match(validateRhythm({ ...base, hits: [2, 1] }).join(), /ascending/);
    assert.match(validateRhythm({ ...base, hits: [1, 1] }).join(), /ascending/);
    assert.match(validateRhythm({ ...base, hits: [] }).join(), /no hits/);
  });
  it("rejects bad meter, slots, bars and tempo", () => {
    assert.match(validateRhythm({ ...base, beatsPerBar: 8 }).join(), /beatsPerBar/);
    assert.match(validateRhythm({ ...base, slotsPerBeat: 6 as never }).join(), /slotsPerBeat/);
    assert.match(validateRhythm({ ...base, bars: 0 }).join(), /bars/);
    assert.match(validateRhythm({ ...base, bpmDefault: 200 }).join(), /bpmDefault/);
  });
  it("tempo is clamped to 40-160", () => {
    assert.equal(clampRhythmBpm(10), 40);
    assert.equal(clampRhythmBpm(500), 160);
    assert.equal(clampRhythmBpm(72.4), 72);
  });
});

describe("count labels from slots per beat", () => {
  it("1 → 1 2 3 4; 2 → 1 & …; 3 → 1 trip let …; 4 → 1 e & a …", () => {
    assert.equal(barLabels(4, 1).join(" "), "1 2 3 4");
    assert.equal(barLabels(4, 2).join(" "), "1 & 2 & 3 & 4 &");
    assert.equal(barLabels(2, 3).join(" "), "1 trip let 2 trip let");
    assert.equal(barLabels(2, 4).join(" "), "1 e & a 2 e & a");
    assert.deepEqual(beatSyllables(3, 1), ["3"]);
    assert.equal(barLabels(3, 1).join(" "), "1 2 3");
  });
});

describe("playback mapping: one tick per slot", () => {
  it("count-in on/off and slot index of each tick", () => {
    const p = byId.get("rhythm-eighth")!;
    const withCount = rhythmPlayConfig(p, false, true);
    assert.equal(withCount.subdivisions, 2);
    assert.equal(withCount.countInBars, 1);
    // 1 bar of count-in = 4 beats × 2 ticks; tick 8 is slot 0, tick 9 slot 1
    assert.equal(positionFromTick(7, withCount).phase, "count-in");
    const t8 = positionFromTick(8, withCount);
    const t9 = positionFromTick(9, withCount);
    assert.ok(t8.phase === "play" && slotAt(t8.beatPos, 2) === 0);
    assert.ok(t9.phase === "play" && slotAt(t9.beatPos, 2) === 1);
    const noCount = rhythmPlayConfig(p, false, false);
    const t0 = positionFromTick(0, noCount);
    assert.ok(t0.phase === "play" && slotAt(t0.beatPos, 2) === 0);
    // one pass = 16 slots, then done
    assert.equal(positionFromTick(16, noCount).phase, "done");
  });
  it("triplets: slot 4 is beat 2, second part", () => {
    const p = byId.get("rhythm-triplets")!;
    const c = rhythmPlayConfig(p, true, false);
    const t = positionFromTick(4, c);
    assert.ok(t.phase === "play");
    assert.equal(slotAt(t.beatPos, 3), 4);
    // 4/3 beats: whole-slot rounding, no float drift
    assert.ok(Math.abs(t.beatPos - 4 / 3) < 1e-12);
  });
});

describe("the nine patterns", () => {
  it("only pattern files in the folder, all valid, unique ids", () => {
    assert.equal(patterns.length, 9);
    for (const p of patterns) assert.deepEqual(validateRhythm(p), [], p.id);
    assert.equal(byId.size, patterns.length);
  });

  const expected: [string, number, number, number, number, number[]][] = [
    // id, bpm, beatsPerBar, bars, slotsPerBeat, hits
    ["rhythm-quarter", 60, 4, 2, 1, range(8)],
    ["rhythm-half-whole", 60, 4, 2, 1, [0, 2, 4]],
    ["rhythm-eighth", 60, 4, 2, 2, range(16)],
    ["rhythm-mixed", 60, 4, 2, 2, [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15]],
    ["rhythm-rests", 60, 4, 2, 1, [0, 2, 3, 4, 5, 7]],
    ["rhythm-triplets", 50, 4, 2, 3, range(24)],
    ["rhythm-shuffle-feel", 60, 4, 2, 3, [0, 2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18, 20, 21, 23]],
    ["rhythm-sixteenth", 50, 4, 2, 4, range(32)],
    ["rhythm-waltz", 60, 3, 4, 1, range(12)],
  ];
  for (const [id, bpm, bpb, bars, spb, hits] of expected) {
    it(id, () => {
      const p = byId.get(id);
      assert.ok(p, `missing ${id}`);
      assert.deepEqual([p.bpmDefault, p.beatsPerBar, p.bars, p.slotsPerBeat, p.hits], [bpm, bpb, bars, spb, hits]);
      assert.ok(p.description && p.description.length > 0);
    });
  }

  it("rests: beat 2 of bar 1 and beat 3 of bar 2 are silent", () => {
    const p = byId.get("rhythm-rests")!;
    assert.equal(totalSlots(p), 8);
    assert.deepEqual(range(8).filter((s) => !p.hits.includes(s)), [1, 6]);
  });
  it("shuffle: the middle third (trip) of every beat is silent", () => {
    const p = byId.get("rhythm-shuffle-feel")!;
    assert.deepEqual(range(24).filter((s) => !p.hits.includes(s)), range(8).map((b) => b * 3 + 1));
  });
});
