import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { PRECACHE_GLOBS } from "./pwaConfig";
import { OG_IMAGE, siteUrlHeadTags } from "./siteTags";

const web = join(dirname(fileURLToPath(import.meta.url)), "../..");

describe("site URL head tags", () => {
  it("nothing without a site address (no guessed domain)", () => {
    assert.deepEqual(siteUrlHeadTags(""), []);
    assert.deepEqual(siteUrlHeadTags("  "), []);
  });

  it("absolute canonical, og:url and og:image from the address", () => {
    const tags = siteUrlHeadTags("https://example.com/");
    const meta = (key: string) => tags.find((t) => t.attrs.property === key || t.attrs.name === key)?.attrs.content;
    assert.equal(tags.find((t) => t.attrs.rel === "canonical")?.attrs.href, "https://example.com/");
    assert.equal(meta("og:url"), "https://example.com/");
    assert.equal(meta("og:image"), "https://example.com/og-image.jpg");
    assert.equal(meta("twitter:card"), "summary_large_image");
  });

  it("the image exists, is a 1200×630 JPEG, and is not precached", () => {
    const buf = readFileSync(join(web, "public", OG_IMAGE.path));
    assert.equal(buf.readUInt16BE(0), 0xffd8, "JPEG signature");
    // Find the SOF0/SOF2 marker for the size
    let i = 2;
    let size: [number, number] | null = null;
    while (i < buf.length) {
      const marker = buf.readUInt16BE(i);
      const len = buf.readUInt16BE(i + 2);
      if (marker === 0xffc0 || marker === 0xffc2) {
        size = [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
        break;
      }
      i += 2 + len;
    }
    assert.deepEqual(size, [OG_IMAGE.width, OG_IMAGE.height]);
    assert.ok(buf.length < 150 * 1024, "keep the share image small");
    assert.ok(!PRECACHE_GLOBS.some((g) => g.includes("jpg")), "offline users don't need the share image");
  });

  it("vite.config.ts uses these tags", () => {
    const config = readFileSync(join(web, "vite.config.ts"), "utf8");
    assert.match(config, /siteUrlHeadTags\(site\.siteUrl\)/);
  });
});
