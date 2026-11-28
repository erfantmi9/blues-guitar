import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { busyId, isBusy, setBusy, subscribeBusy } from "@/lib/activity";
import { isIosSafari, isStandaloneDisplay } from "./installEnv";
import { appVersion, usesAppShell } from "./pwaConfig";

const here = dirname(fileURLToPath(import.meta.url));

describe("service worker navigation fallback", () => {
  it("app routes get the cached index.html", () => {
    for (const p of ["/", "/path", "/lesson/s1-l1", "/lesson/notes-l1", "/practice", "/glossary/level/3", "/glossary/instrument", "/no-such-page"])
      assert.equal(usesAppShell(p), true, p);
  });
  it("assets and anything with a file extension do not (a missing file stays a real 404)", () => {
    for (const p of ["/assets/index-abc.js", "/assets/x", "/sw.js", "/manifest.webmanifest", "/icons/missing.png", "/robots.txt", "/nope.css"])
      assert.equal(usesAppShell(p), false, p);
  });
});

describe("app version", () => {
  it("first 7 characters of the commit, or dev", () => {
    assert.equal(appVersion("0952124abcdef0123456789"), "0952124");
    assert.equal(appVersion(undefined), "dev");
    assert.equal(appVersion(""), "dev");
  });
});

describe("install environment", () => {
  const iphoneSafari = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const iphoneChrome = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0 Mobile/15E148 Safari/604.1";
  const ipadAsMac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
  const androidChrome = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36";
  it("iOS Safari gets the Add to Home Screen hint; other browsers don't", () => {
    assert.equal(isIosSafari(iphoneSafari, 5), true);
    assert.equal(isIosSafari(ipadAsMac, 5), true); // iPadOS reports a Mac
    assert.equal(isIosSafari(ipadAsMac, 0), false); // a real Mac
    assert.equal(isIosSafari(iphoneChrome, 5), false);
    assert.equal(isIosSafari(androidChrome, 5), false);
  });
  it("standalone from display-mode or navigator.standalone (iOS)", () => {
    assert.equal(isStandaloneDisplay(true, undefined), true);
    assert.equal(isStandaloneDisplay(false, true), true);
    assert.equal(isStandaloneDisplay(false, undefined), false);
  });
});

describe("practice activity (holds back an update reload)", () => {
  it("busy while any source is busy; notifies only on change", () => {
    let calls = 0;
    const off = subscribeBusy(() => calls++);
    const a = busyId("engine");
    const b = busyId("session-timer");
    assert.equal(isBusy(), false);
    setBusy(a, true);
    setBusy(b, true);
    assert.equal(isBusy(), true);
    setBusy(a, false);
    assert.equal(isBusy(), true);
    setBusy(b, false);
    assert.equal(isBusy(), false);
    assert.equal(calls, 2); // idle → busy, busy → idle
    off();
  });
});

describe("PWA wiring", () => {
  const config = readFileSync(join(here, "../../vite.config.ts"), "utf8");
  const manifest = JSON.parse(readFileSync(join(here, "../../public/manifest.webmanifest"), "utf8"));
  it("prompt updates, one manifest (the plugin doesn't generate another), no dev service worker", () => {
    assert.match(config, /registerType: "prompt"/);
    assert.match(config, /manifest: false/);
    assert.match(config, /devOptions: \{ enabled: false \}/);
    assert.match(config, /navigateFallbackDenylist: NAVIGATE_FALLBACK_DENYLIST/);
  });
  it("manifest has what installs need", () => {
    assert.equal(manifest.id, "/");
    assert.equal(manifest.start_url, "/");
    assert.equal(manifest.scope, "/");
    assert.equal(manifest.display, "standalone");
    assert.equal(manifest.lang, "fa");
    assert.equal(manifest.dir, "rtl");
    assert.deepEqual(manifest.categories, ["education", "music"]);
    const icon = (size: string, purpose: string) => manifest.icons.some((i: { sizes: string; purpose?: string }) => i.sizes === size && i.purpose === purpose);
    assert.ok(icon("192x192", "any") && icon("512x512", "any") && icon("512x512", "maskable"));
    assert.deepEqual(manifest.shortcuts.map((s: { url: string }) => s.url), ["/practice", "/backing", "/path"]);
  });
});
