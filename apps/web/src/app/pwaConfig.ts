/**
 * PWA rules shared by vite.config.ts (build) and tests. Pure: no browser or Node-only APIs.
 */

/**
 * SPA navigations are answered with the cached index.html, EXCEPT these paths: anything under
 * /assets/ and anything that looks like a file (has an extension). A missing file must stay a real
 * 404, not an HTML page that a script or image tag would choke on.
 */
export const NAVIGATE_FALLBACK_DENYLIST: RegExp[] = [/^\/assets\//, /\/[^/?#]+\.[a-z0-9]+$/i];

/** Would the service worker answer this navigation path with index.html? */
export const usesAppShell = (pathname: string) => !NAVIGATE_FALLBACK_DENYLIST.some((re) => re.test(pathname));

/** Files precached for offline use: the whole build (code, styles, fonts, icons, the page, the manifest) */
export const PRECACHE_GLOBS = ["**/*.{js,css,html,svg,png,ico,woff,woff2,webmanifest,txt}"];

/** Not precached: the link-preview image is fetched by crawlers only, never by the app */
export const PRECACHE_IGNORES = ["**/node_modules/**/*", "og-image.png"];

/** Version shown in settings: the first 7 characters of the deployed commit, or "dev" for local builds */
export const appVersion = (commitSha: string | undefined) => (commitSha && commitSha.trim() ? commitSha.trim().slice(0, 7) : "dev");
