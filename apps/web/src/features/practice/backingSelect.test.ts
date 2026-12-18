import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BACKING_ORDER, backingHref, backingTrackIdOf, compareBackingTracks, pickBackingTrack } from "./backingSelect";

// The same files import.meta.glob registers (content/backing/*.ts)
const dir = join(dirname(fileURLToPath(import.meta.url)), "content/backing");
const ids = await Promise.all(
  readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .map(async (f) => ((await import(pathToFileURL(join(dir, f)).href)).default as { id: string }).id),
);

const tracks = [{ id: "b" }, { id: "a" }, { id: "c" }];

describe("backing track selection", () => {
  it("the URL wins, then the stored choice, then the first track", () => {
    assert.equal(pickBackingTrack(tracks, "c", "a")?.id, "c");
    assert.equal(pickBackingTrack(tracks, null, "a")?.id, "a");
    assert.equal(pickBackingTrack(tracks, null, null)?.id, "b");
  });

  it("skips unknown ids instead of failing", () => {
    assert.equal(pickBackingTrack(tracks, "gone", "a")?.id, "a");
    assert.equal(pickBackingTrack(tracks, "gone", "also-gone")?.id, "b");
    assert.equal(pickBackingTrack([], "a", "a"), undefined);
  });

  it("orders listed tracks first, then the rest by id", () => {
    const sorted = [{ id: "zz-new" }, { id: "aa-new" }, ...BACKING_ORDER.map((id) => ({ id }))].sort(compareBackingTracks);
    assert.deepEqual(
      sorted.map((t) => t.id),
      [...BACKING_ORDER, "aa-new", "zz-new"],
    );
  });

  it("every id in BACKING_ORDER is a real track, listed once", () => {
    assert.equal(new Set(BACKING_ORDER).size, BACKING_ORDER.length);
    for (const id of BACKING_ORDER) assert.ok(ids.includes(id), `unknown track "${id}"`);
  });
});

describe("backing links", () => {
  it("builds and reads ?track= links", () => {
    assert.equal(backingHref("a7-shuffle-vamp"), "/backing?track=a7-shuffle-vamp");
    assert.equal(backingTrackIdOf(backingHref("a7-shuffle-vamp")), "a7-shuffle-vamp");
    assert.equal(backingTrackIdOf("/backing"), null);
    assert.equal(backingTrackIdOf("/practice?track=x"), null);
  });
});
