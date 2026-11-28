import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import { createGeometry, isCompact } from "./geometry";

describe("fretboard geometry", () => {
  it("the 12-fret neck is unchanged (all current uses: lessons, glossary, tab player, backing, fretboard page)", () => {
    const g = createGeometry(12);
    assert.equal(g.W, 900);
    assert.equal(isCompact(12), false);
    assert.equal(g.fretX.length, 13);
    assert.equal(g.fretX[0], 76);
    assert.ok(Math.abs(g.fretX[12]! - 886) < 1e-9);
    assert.equal(g.noteX(0), 42);
    assert.equal(g.stringY(6), 30);
    assert.equal(g.stringY(1), 270);
  });

  it("fretCount=5: compact, narrower canvas so cells are drawn larger; only open + frets 1-5", () => {
    const g = createGeometry(5);
    assert.equal(isCompact(5), true);
    assert.equal(g.W, 76 + 14 + 5 * 68);
    assert.equal(g.fretX.length, 6);
    // On a 358px-wide phone view, each fret is drawn wider than on the full neck
    const pxPerUnit = 358 / g.W;
    const fret1 = (g.fretX[1]! - g.fretX[0]!) * pxPerUnit;
    const full = createGeometry(12);
    const fullFret1 = (full.fretX[1]! - full.fretX[0]!) * (640 / full.W); // full neck has a 640px minimum width
    assert.ok(fret1 > fullFret1, `${fret1} > ${fullFret1}`);
    assert.ok(fret1 >= 44, `fret cell ${fret1}px should be a comfortable touch target`);
  });
});
