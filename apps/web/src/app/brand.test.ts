import { strict as assert } from "node:assert";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { brandColorsFromCss, MARK_COMPACT, markSvg } from "@/components/brand/markGeometry";
import { site } from "@/config/site";
import { BACKUP_APP, LEGACY_BACKUP_APPS } from "@/lib/storage/backup";

const web = join(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel: string) => readFileSync(join(web, rel), "utf8");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

// Built from parts so this file doesn't contain the old name itself
const OLD = [["Slow", "Bend"].join(" "), ["slow", "bend"].join("-")];
const TEXT = /\.(ts|tsx|css|html|svg|json|webmanifest|txt)$/;

describe("brand", () => {
  it("the old name is gone from src, public and index.html (except the backup compatibility constant)", () => {
    const found: string[] = [];
    const scanned = [...files(join(web, "src")), ...files(join(web, "public")), join(web, "index.html")]
      // Tests may name the old value on purpose (backup.test.ts checks that old backups still load)
      .filter((p) => TEXT.test(p) && !p.endsWith(".test.ts"));
    for (const p of scanned) {
      const rel = relative(web, p).replaceAll("\\", "/");
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (!OLD.some((o) => line.toLowerCase().includes(o.toLowerCase()))) return;
          // Allowed: the legacy backup app value and its comment, in lib/storage/backup.ts only
          const allowed = rel === "src/lib/storage/backup.ts" && /LEGACY_BACKUP_APPS|before the rename/.test(line);
          if (!allowed) found.push(`${rel}:${i + 1}`);
        });
    }
    assert.ok(scanned.length > 50, "scanned too few files");
    assert.deepEqual(found, []);
  });

  it("backup files: new app name, old one still accepted", () => {
    assert.equal(BACKUP_APP, "glowfret");
    assert.deepEqual(LEGACY_BACKUP_APPS, ["slow-bend"]);
  });

  it("index.html and the manifest use the site name; install identity is unchanged", () => {
    assert.equal(site.name, "Glowfret");
    const html = read("index.html");
    assert.match(html, new RegExp(`<title>${site.name}</title>`));
    assert.match(html, new RegExp(`apple-mobile-web-app-title" content="${site.name}"`));
    const manifest = JSON.parse(read("public/manifest.webmanifest")) as Record<string, unknown>;
    assert.equal(manifest.name, site.name);
    assert.equal(manifest.short_name, site.name);
    // Changing these would make installed apps a different app instead of updating in place
    assert.equal(manifest.id, "/");
    assert.equal(manifest.scope, "/");
    assert.equal(manifest.start_url, "/");
  });

  it("favicon.svg is the compact mark from markGeometry.ts (regenerate it if the mark changes)", () => {
    const colors = brandColorsFromCss(read("src/styles/global.css"));
    assert.deepEqual(colors, { amber: "#E8872B", ink: "#14110F", cream: "#EDE3D3" });
    assert.equal(read("public/favicon.svg").trim(), markSvg(MARK_COMPACT, colors));
  });

  it("the logo code uses tokens only (no hard-coded colors)", () => {
    for (const f of ["src/components/brand/Logo.tsx", "src/components/brand/Logo.module.css", "src/components/brand/markGeometry.ts"]) {
      assert.doesNotMatch(read(f), /#[0-9a-f]{3,8}\b|rgb\(/i, f);
    }
  });
});
