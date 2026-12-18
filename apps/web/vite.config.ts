import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { site } from "./src/config/site";
import { duplicateModuleProblems } from "./src/app/bundleGuard";
import { NAVIGATE_FALLBACK_DENYLIST, PRECACHE_GLOBS, PRECACHE_IGNORES, appVersion } from "./src/app/pwaConfig";
import { siteHeadTags } from "./src/app/siteTags";

/**
 * Fails the build if a module is bundled twice (same file under ids differing in case, or a second
 * copy of react / react-dom / scheduler). A second React broke every page in production; see
 * src/app/bundleGuard.ts and its test src/app/bundle.test.ts.
 */
function noDuplicateModules(): Plugin {
  return {
    name: "no-duplicate-modules",
    apply: "build",
    generateBundle(_options, bundle) {
      const ids = Object.values(bundle).flatMap((out) => (out.type === "chunk" ? out.moduleIds : []));
      const problems = duplicateModuleProblems(ids);
      if (problems.length) this.error(`Duplicate modules in the bundle:\n- ${problems.join("\n- ")}`);
    },
  };
}

/**
 * canonical + og:url once site.siteUrl is set (no guessed address); og:image (absolute, needed by link-preview
 * crawlers) from siteUrl or Vercel's production domain. Logic in src/app/siteTags.ts.
 */
function siteUrlTags(): Plugin {
  return {
    name: "site-url-tags",
    transformIndexHtml() {
      const alt = `${site.name} · ${site.tagline}`;
      return siteHeadTags(site.siteUrl, process.env.VERCEL_PROJECT_PRODUCTION_URL, alt).map((t) => ({ ...t, injectTo: "head" as const }));
    },
  };
}

export default defineConfig({
  // Served from the domain root (Vercel); routes like /practice are rewritten to index.html
  base: "/",
  plugins: [
    react(),
    siteUrlTags(),
    noDuplicateModules(),
    // Offline + installable. The manifest stays public/manifest.webmanifest (one source of truth),
    // so the plugin must not generate a second one. Service worker in production builds only.
    VitePWA({
      registerType: "prompt", // never auto-reload: the learner presses «بارگذاری مجدد» (src/app/pwa.ts)
      injectRegister: false, // registered by src/app/pwa.ts
      manifest: false,
      includeManifestIcons: false,
      devOptions: { enabled: false },
      workbox: {
        globPatterns: PRECACHE_GLOBS,
        globIgnores: PRECACHE_IGNORES,
        navigateFallback: "index.html",
        navigateFallbackDenylist: NAVIGATE_FALLBACK_DENYLIST,
        cleanupOutdatedCaches: true,
        // Waits for the learner (prompt), but once activated it controls open pages at once,
        // so "offline ready" is true right after the first visit
        skipWaiting: false,
        clientsClaim: true,
      },
    }),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion(process.env.VERCEL_GIT_COMMIT_SHA)),
    __APP_BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // A separate, long-cached vendor chunk for React. This group is NOT what keeps React single:
          // the duplicate React (2026-11) came from the "@" alias path case (see resolve.alias) and is now
          // blocked by the no-duplicate-modules plugin above. Without this group React simply goes into index.
          groups: [{ name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }],
        },
      },
    },
  },
  resolve: {
    // "/src" is resolved by Vite against `root`, so "@/…" imports get exactly the same path spelling as
    // every other module. An absolute path built from import.meta.url can differ in drive-letter case on
    // Windows ("c:\" vs Vite's "C:/"): then each file reached through "@/" (all lazy pages) and their
    // `react` import became separate modules, React was bundled twice and every page failed in production.
    alias: { "@": "/src" },
  },
  // The web app has no connection to apps/api for now (localStorage only).
  // When sync is added, configure the API address via an env variable, not a hard-coded value.
  server: {
    host: true, // reachable from a phone on the same network
  },
});
