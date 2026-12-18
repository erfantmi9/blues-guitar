import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { OG_IMAGE, publicOrigin, siteHeadTags } from "./siteTags";

const web = join(dirname(fileURLToPath(import.meta.url)), "../..");
const attr = (tags: ReturnType<typeof siteHeadTags>, key: string) =>
  tags.find((t) => t.attrs.property === key || t.attrs.name === key || t.attrs.rel === key);

describe("site head tags", () => {
  it("origin: owner's siteUrl first, then Vercel's production host, else none", () => {
    assert.equal(publicOrigin("https://example.com/", "x.vercel.app"), "https://example.com");
    assert.equal(publicOrigin("", "x.vercel.app"), "https://x.vercel.app");
    assert.equal(publicOrigin("", "https://x.vercel.app/"), "https://x.vercel.app");
    assert.equal(publicOrigin("", undefined), null);
    assert.equal(publicOrigin(" ", " "), null);
  });

  it("no address known: no tags at all", () => {
    assert.deepEqual(siteHeadTags("", undefined, "alt"), []);
  });

  it("only the Vercel host: absolute og:image, but no canonical or og:url", () => {
    const tags = siteHeadTags("", "x.vercel.app", "alt");
    assert.equal(attr(tags, "og:image")?.attrs.content, "https://x.vercel.app/og-image.png");
    assert.equal(attr(tags, "twitter:card")?.attrs.content, "summary_large_image");
    assert.equal(attr(tags, "canonical"), undefined);
    assert.equal(attr(tags, "og:url"), undefined);
  });

  it("owner's siteUrl: canonical, og:url and og:image all use it", () => {
    const tags = siteHeadTags("https://example.com", "x.vercel.app", "alt");
    assert.equal(attr(tags, "canonical")?.attrs.href, "https://example.com/");
    assert.equal(attr(tags, "og:url")?.attrs.content, "https://example.com/");
    assert.equal(attr(tags, "og:image")?.attrs.content, "https://example.com/og-image.png");
  });

  it("the image file exists with the declared PNG size", () => {
    const file = join(web, "public", OG_IMAGE.path);
    assert.ok(existsSync(file));
    const png = readFileSync(file);
    assert.equal(png.readUInt32BE(16), OG_IMAGE.width);
    assert.equal(png.readUInt32BE(20), OG_IMAGE.height);
  });

  it("vite.config wires the tags plugin with Vercel's production host", () => {
    const cfg = readFileSync(join(web, "vite.config.ts"), "utf8");
    assert.match(cfg, /siteHeadTags\(/);
    assert.match(cfg, /VERCEL_PROJECT_PRODUCTION_URL/);
  });
});
