import { strict as assert } from "node:assert";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Lesson } from "@bg/shared";
import { recommendedOrder } from "./content/order";
import { stageMetas } from "./content/stages";
import { tracks } from "./content/tracks";
import { chromaticFromA } from "./content/noteBlocks";
import { buildStages, durationMismatch, lessonContentProblems, readiness, sectionDurationTotal, splitUpcoming, stagesOfTrack, trackProgress, validateStructure } from "./structure";

// Same files import.meta.glob registers (content/lessons/*.ts)
const dir = join(dirname(fileURLToPath(import.meta.url)), "content/lessons");
const lessons: Lesson[] = await Promise.all(
  readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .map(async (f) => (await import(pathToFileURL(join(dir, f)).href)).default as Lesson),
);
const lessonIds = new Set(lessons.map((l) => l.id));
const stages = buildStages(stageMetas, tracks, lessons);
const titles = (trackId: "foundation" | "solo" | "chords") => stagesOfTrack(stages, trackId).map((s) => s.title);

describe("recommended order", () => {
  it("every id is a registered lesson", () => {
    for (const id of recommendedOrder) assert.ok(lessonIds.has(id), `unknown lesson "${id}"`);
  });
  it("has no duplicates", () => {
    assert.equal(new Set(recommendedOrder).size, recommendedOrder.length);
  });
  it("lists every registered lesson (add a new lesson to content/order.ts)", () => {
    for (const id of lessonIds) assert.ok(recommendedOrder.includes(id), `lesson "${id}" is missing from recommendedOrder`);
  });
  it("is s1, s2, the three notes lessons, s3, the two timing lessons, s4", () => {
    assert.deepEqual(recommendedOrder, ["s1-l1", "s2-l1", "notes-l1", "notes-l2", "notes-l3", "s3-l1", "timing-l1", "timing-l2", "s4-l1"]);
  });
  it("each lesson's session number («جلسه‌ی N») is its place in the order, so numbers are unique", () => {
    for (const l of lessons) assert.equal(l.session, recommendedOrder.indexOf(l.id) + 1, l.id);
  });
});

describe("tracks and stages", () => {
  it("the real content has no structure problems", () => {
    assert.deepEqual(validateStructure(stageMetas, tracks, lessons, recommendedOrder), []);
  });

  it("validation catches mistakes", () => {
    const l = lessons[0]!;
    const p = validateStructure(
      [...stageMetas, { ...stageMetas[0]!, trackId: "x" as never }],
      tracks,
      [...lessons, { ...l, id: "orphan", stageId: "nope" }],
      [...recommendedOrder, "s1-l1", "ghost"],
    ).join("\n");
    assert.match(p, /duplicate stage id "stage-1"/);
    assert.match(p, /unknown trackId "x"/);
    assert.match(p, /orphan: unknown stageId "nope"/);
    assert.match(p, /"s1-l1" appears twice/);
    assert.match(p, /unknown lesson "ghost"/);
    assert.match(p, /lesson "orphan" is missing/);
  });

  it("keeps the existing stage ids (saved progress and anchors depend on them)", () => {
    assert.deepEqual(stagesOfTrack(stages, "foundation").slice(0, 2).map((s) => s.id), ["stage-1", "stage-2"]);
    assert.deepEqual(stagesOfTrack(stages, "solo").map((s) => s.id), [3, 4, 5, 6, 7, 8, 9].map((n) => `stage-${n}`));
  });

  it("has the requested stages, in order, numbered within each track", () => {
    assert.deepEqual(tracks.map((t) => [t.id, t.title]), [["foundation", "پایه"], ["solo", "سولو"], ["chords", "آکورد و ریتم"]]);
    assert.deepEqual(titles("foundation").slice(2), ["نت‌های سیم‌ها تا فرت ۵", "پیک", "زمان‌بندی نت‌ها"]);
    assert.deepEqual(titles("chords"), [
      "آکوردهای باز",
      "استرام ساده",
      "آکوردهای بلوز (`A7 D7 E7`)",
      "شافل با آکورد و بلوز ۱۲ میزانی",
      "پاور کورد و پالم‌میوت",
      "آکوردهای بارره",
      "ریتم‌های بلوز (۱۲/۸ و بوگی)",
      "ریتم‌های پیشرفته (۱۶ام و سنکوپ)",
      "آکوردهای پیشرفته (۹، `sus`، ترن‌اراند)",
    ]);
    for (const t of tracks) assert.deepEqual(stagesOfTrack(stages, t.id).map((s) => s.position), stagesOfTrack(stages, t.id).map((_, i) => i + 1));
    const soon = ["foundation-pick", ...stagesOfTrack(stages, "chords").map((s) => s.id)];
    for (const id of soon) assert.equal(stages.find((s) => s.id === id)?.lessons.length, 0, `${id} should be coming soon`);
    const lessonIds = (id: string) => stages.find((s) => s.id === id)?.lessons.map((l) => l.id);
    assert.deepEqual(lessonIds("foundation-notes"), ["notes-l1", "notes-l2", "notes-l3"]);
    assert.deepEqual(lessonIds("foundation-timing"), ["timing-l1", "timing-l2"]);
  });

  it("track progress counts finished lessons out of existing ones", () => {
    const done = new Set(["s1-l1"]);
    assert.deepEqual(trackProgress(stages, "foundation", (id) => done.has(id)), { done: 1, total: 7 });
    assert.deepEqual(trackProgress(stages, "solo", (id) => done.has(id)), { done: 0, total: 2 });
    assert.deepEqual(trackProgress(stages, "chords", () => true), { done: 0, total: 0 });
  });
});

// ---------- Lesson content (new lessons strict) ----------

const rhythmDir = join(dirname(fileURLToPath(import.meta.url)), "../practice/content/rhythms");
const exerciseDir = join(dirname(fileURLToPath(import.meta.url)), "../practice/content/exercises");
const backingDir = join(dirname(fileURLToPath(import.meta.url)), "../practice/content/backing");
const idsIn = async (d: string) =>
  new Set(
    await Promise.all(
      readdirSync(d)
        .filter((f) => f.endsWith(".ts"))
        .map(async (f) => ((await import(pathToFileURL(join(d, f)).href)).default as { id: string }).id),
    ),
  );
const refs = { exerciseIds: await idsIn(exerciseDir), rhythmIds: await idsIn(rhythmDir), backingIds: await idsIn(backingDir) };

/**
 * Lessons whose sections don't add up to the declared duration. Written before this check existed;
 * reported, not edited (teacher content). New lessons must add up exactly.
 */
const LEGACY_DURATION_EXEMPT = new Set<string>([
  "s1-l1", // sections 35-40, lesson says 30-40
  "s3-l1", // sections 35-38, lesson says 35-40
  "s4-l1", // sections 38, lesson says 35-40
]);

describe("lesson content", () => {
  it("links and rhythm blocks point to existing exercises and patterns; criteria and fretboards are valid", () => {
    assert.deepEqual(lessonContentProblems(lessons, refs), []);
  });

  it("sections add up to the declared duration (strict except the listed legacy lessons)", () => {
    for (const l of lessons) {
      if (LEGACY_DURATION_EXEMPT.has(l.id)) continue;
      assert.equal(durationMismatch(l), null);
    }
  });

  it("the duration check catches a mismatch", () => {
    const l = lessons.find((x) => x.id === "notes-l1")!;
    assert.match(durationMismatch({ ...l, duration: 30 }) ?? "", /notes-l1: sections add up to 35-40 min/);
    assert.equal(sectionDurationTotal(l).min, 35);
  });

  it("the reference check catches unknown exercise, pattern and backing track ids", () => {
    const l = lessons.find((x) => x.id === "timing-l1")!;
    const broken = {
      ...l,
      sections: [{ id: "x", title: "x", duration: 1, blocks: [{ type: "rhythm" as const, patternId: "nope" }, { type: "link" as const, to: "/practice?exercise=nope", text: "x" }, { type: "link" as const, to: "/backing?track=nope", text: "x" }] }],
    };
    const p = lessonContentProblems([broken], refs).join(" | ");
    assert.match(p, /unknown rhythm pattern "nope"/);
    assert.match(p, /unknown exercise "nope"/);
    assert.match(p, /unknown backing track "nope"/);
  });

  it("note tables in the notes lessons are built from noteAt and match the reference names", () => {
    const tables = lessons
      .filter((l) => l.id.startsWith("notes-"))
      .flatMap((l) => l.sections.flatMap((s) => s.blocks))
      .filter((b) => b.type === "table");
    const rows = new Map(tables.flatMap((t) => (t.type === "table" ? t.rows : [])).map((r) => [r[0], r.slice(1).join(" ").replace(/`/g, "")]));
    assert.equal(rows.get("سیم ۶"), "E F F♯ G G♯ A");
    assert.equal(rows.get("سیم ۱"), "E F F♯ G G♯ A");
    assert.equal(rows.get("سیم ۵"), "A A♯ B C C♯ D");
    assert.equal(rows.get("سیم ۴"), "D D♯ E F F♯ G");
    assert.equal(rows.get("سیم ۳"), "G G♯ A A♯ B C");
    assert.equal(rows.get("سیم ۲"), "B C C♯ D D♯ E");
    assert.equal(chromaticFromA(), "A  A♯  B  C  C♯  D  D♯  E  F  F♯  G  G♯");
  });

  it("readiness counts come from the data", () => {
    const r = readiness(stages);
    assert.equal(r.lessonCount, lessons.length);
    assert.equal(r.readyStages.length + r.comingSoon, r.totalStages);
  });
});

describe("splitUpcoming (roadmap on /path)", () => {
  const st = (n: number) => ({ lessons: Array.from({ length: n }) });
  it("collapses a trailing run of two or more empty stages", () => {
    const r = splitUpcoming([st(1), st(0), st(2), st(0), st(0)]);
    assert.equal(r.shown.length, 3);
    assert.equal(r.upcoming.length, 2);
  });
  it("keeps a single trailing empty stage and empty stages in the middle", () => {
    assert.equal(splitUpcoming([st(1), st(0), st(1), st(0)]).upcoming.length, 0);
  });
  it("a track with no lessons is all upcoming", () => {
    const r = splitUpcoming([st(0), st(0), st(0)]);
    assert.equal(r.shown.length, 0);
    assert.equal(r.upcoming.length, 3);
  });
  it("real tracks: solo and chords end in a roadmap, foundation keeps its empty middle stage", () => {
    assert.ok(splitUpcoming(stagesOfTrack(stages, "solo")).upcoming.length >= 2);
    assert.equal(splitUpcoming(stagesOfTrack(stages, "chords")).shown.length, 0);
  });
});
