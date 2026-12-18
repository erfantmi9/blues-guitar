# CLAUDE.md

## Project
**Glowfret** («گیتار بلوز، قدم‌به‌قدم»; pronounced «گلوفرت»; renamed from "Slow Bend" on 2026-11-28): a public site for learning electric guitar (Blues path) from zero. Persian, right-to-left (RTL).
- Brand: see "Brand" below.
- Menu (`app/navItems.ts`): `place: "bar"` items are in the phone's bottom bar, `place: "more"` go into «بیشتر» on a phone; the desktop sidebar shows all. The header holds only the logo.
- Home (`features/dashboard`): logic in `home.ts` (tested). New user = no lesson started (ticked criterion, report, non-empty draft or completion) and no glossary term learned; practice settings don't count. Otherwise: continue the first unfinished lesson in `recommendedOrder` (card shows its track label and a «مسیر دیگری انتخاب کن» link to `/path`), routine built from its Sections (rows link only to `/practice` or `/backing`), stats from stored data only (no streaks or BPM records).

## Brand
- Name in `config/site.ts` (`site.name`). Inside Persian text use `<BrandName />` (`components/brand/Logo.tsx`): a `bdi dir="ltr"` in the body font (not `` `Glowfret` `` in RichText).
- Tokens (same in both themes) in `global.css`: `--brand-amber` #e8872b, `--brand-ink` #14110f, `--brand-cream` #ede3d3.
- Mark geometry (viewBox 120, draw order = array order) is data in `components/brand/markGeometry.ts`: `MARK_FULL` (tile, nut, 3 strings, 3 frets, ring, note) and `MARK_COMPACT` (2 strings, 2 frets, bigger note; used automatically at size ≤ 32). `LogoMark` renders it with `var(--brand-*)`; `Logo` = mark + wordmark «Glow» (`--text`) «fret» (`--accent-text`), Vazirmatn Variable weight 600, gap 0.5em; `variant="mark"` keeps the name for screen readers; `compact` hides the wordmark under 480 px. `animate`: the ring brightens once (opacity 0.3 → 0.6 → 0.3), off with reduced-motion.
- Full logo: header (wordmark shown on phones too, since the header holds nothing else), new-user home hero, /about, 404, footer. Mark only: error page, returning-user home cards.
- Static icons are generated from the same data with colors read from the tokens (`markSvg` + `brandColorsFromCss`): `public/favicon.svg` (compact), `icons/favicon-32.png` (compact), `icon-192/512.png` (full, rounded tile, transparent corners), `icon-maskable-512.png` (square tile, content scaled to 66 %), `apple-touch-icon.png` 180 (square tile). There is no generator in the repo (rendered with headless Chrome from a throwaway script); `src/app/brand.test.ts` fails if favicon.svg no longer matches the geometry, so regenerate the icons when the mark changes. At 16 px the frets of the compact mark blur.
- `src/app/brand.test.ts` also fails if the old name appears in src, public or index.html (tests excepted), and pins manifest `id`/`scope`/`start_url` = "/" (installed apps update in place).

## Structure (npm workspaces monorepo)
- `apps/web`: Vite + React + TypeScript + React Router. The site.
- `apps/api`: Hono. Not used yet.
- `packages/shared`: shared types (lessons, music, tab exercises, backing tracks).
- Only `apps/web` and `packages/shared` are installed and deployed on Vercel (`vercel.json`).
- **Vercel deploys `main` only:** `git.deploymentEnabled` (`"*"`/`"**": false`, `"main": true`; `**` because `*` doesn't match branch names with `/`), plus `ignoreCommand` that skips any build whose `VERCEL_GIT_COMMIT_REF` isn't `main` (also skips CLI deploys without git metadata). Other branches and PRs get no preview.
- **`.vercelignore` is an allowlist:** only root `package.json`, `package-lock.json`, `tsconfig.base.json`, `vercel.json`, `apps/web` and `packages/shared` are uploaded, without tests, `*.md` and `.env*`. A new root file the build needs must be added there. Check: copy only `git ls-files` minus `git ls-files -c -i --exclude-from=.vercelignore` into an empty folder and run the install and build commands from `vercel.json` (done 2026-12-18: 219 of 253 files, build OK).

## Commands
- `npm run dev` (web + api; `npm run dev:web` for the site only)
- `npm test` (node:test via tsx; files `apps/web/src/**/*.test.ts`)
- `npm run typecheck`
- `npm run build`

## Conventions
- **Tracks:** three tracks, `foundation` («پایه»), `solo` («سولو»), `chords` («آکورد و ریتم») in `features/lessons/content/tracks.ts`. Every stage in `content/stages.ts` has a `trackId`; stage order within a track = file order, and the displayed stage number is its `position` in its track (no global stage number). Stage and lesson ids never change (progress keys and `#stage-N` anchors depend on them). A stage with no lessons is "به‌زودی". Pure logic and validation in `features/lessons/structure.ts` (tested in `features/lessons/order.test.ts`).
- **Recommended order:** `features/lessons/content/order.ts` (`recommendedOrder`) is the only source of the suggested lesson order across tracks. **Every new lesson must be added to `recommendedOrder`**; the test fails if a registered lesson is missing, an id is unknown, or one repeats. A lesson's `session` («جلسه‌ی N») must equal its place in that list (tested; adding a lesson in the middle means renumbering the later ones' `session`). Nothing is locked; the order is only a suggestion (home "continue" card, «پیشنهاد بعدی» on `/path`).
- **Lessons today (9):** s1-l1, s2-l1, notes-l1..3 (stage `foundation-notes`), s3-l1, timing-l1..2 (stage `foundation-timing`), s4-l1. New lesson ids use the stage slug: `<slug>-l<k>`.
- **Lesson checks** (`structure.ts` `lessonContentProblems` + `durationMismatch`, run in dev and in `order.test.ts`): links to `/practice?exercise=` / `?pattern=` and `rhythm` blocks must point to existing ids; sections must add up exactly to the lesson duration. Legacy exceptions, reported not edited: s1-l1 (35-40 vs 30-40), s3-l1 (35-38 vs 35-40), s4-l1 (38 vs 35-40).
- **Note names:** logic uses `#` (`NoteName`); every display uses `displayNoteName()` (♯). Note tables, pre blocks and fretboards in lessons are built from `noteAt` (`features/lessons/content/noteBlocks.ts`), never typed by hand.
- **Fretboard:** `fretCount` (default 12, unchanged 900-wide geometry). ≤ 7 frets = compact canvas, fits a phone without scrolling (e.g. `fretCount={5}`). `quiz` mode: labels say only «سیم n، فرت f», every cell is a focusable button, clicks never reveal names.
- **`/path`:** jump links to the three tracks (with progress), then one section per track with a progress bar (finished / existing lessons). `PathNeck` is drawn for the solo track only (also on home). An open stage none of whose lessons is started shows «شروع نشده» (muted, no accent border); on phones the badge sits under the text. A stage with no lessons is one compact row; a trailing run of two or more of them (`splitUpcoming` in `structure.ts`, tested) is collapsed into a «N مرحله‌ی بعدی در راه است» roadmap (`<details>`), which the neck opens when one of those stages is clicked.
- **`/log` («گزارش‌ها»):** every saved lesson report, grouped by lesson (read from the lesson progress keys; nothing new stored), plus counts and an empty state linking to the next lesson.
- **`/fretboard`:** views «آزاد», «نت‌های بدون دیز» (frets 0-12, A as root) and «پنتاتونیک» (`A_MINOR_PENTATONIC_POS1`).
- **Content:** each lesson, tab exercise and backing track is its own file, registered automatically with `import.meta.glob`:
  - lessons: `apps/web/src/features/lessons/content/lessons/`
  - tab exercises: `apps/web/src/features/practice/content/exercises/`
  - backing tracks: `apps/web/src/features/practice/content/backing/`
  - rhythm patterns: `apps/web/src/features/practice/content/rhythms/` (validated on load; helpers like `noteExercises.ts` live next to these folders, not inside)
  - Don't put other `.ts` files (e.g. tests) in these folders: the glob would pick them up.
- **Storage:** only through `apps/web/src/lib/storage` (`defineKey` with a schema `version`, `useStoredValue`). Never use `localStorage` directly.
- **Design tokens:** only in `apps/web/src/styles/global.css` (dark and light themes). No hard-coded colors in components.
- **Animation:** new animations use only `transform`/`opacity` and respect `prefers-reduced-motion`. (Some existing CSS also transitions color/background/border.)
- **Direction:** the page is RTL, but the Fretboard, Tab and every music display use `dir="ltr"`. English inside Persian text goes between backticks (rendered as LTR `bdi` in the body font; monospace is only for tab/pre blocks).
- **RichText display rules** (`features/lessons/components/RichText.tsx`): ASCII digits in the Persian (non-backtick) parts are shown as Persian digits; lesson paragraphs pass `resolve` so a backtick span that is an exercise id (e.g. «`s2-alt-picking`») shows the exercise title. Source text stays as the teacher wrote it.

## Glossary and concepts
- `/glossary` is an 8-level learning path (ids 0–7) (not alphabetical): `content/glossary/levels.ts`, `terms-l<N>.ts` and `quiz-l<N>.ts` (file order = teaching order); validated in `lib/content/reference.ts` (unique ids, prerequisites earlier and acyclic, `related` mutual, `meetAt.lessonId` exists, valid `correctIndex`). Levels 3–7 are "به‌زودی" (7 = «آکوردها»); nothing is locked.
- Pages: `/glossary` (timeline, search, continue, `?lesson=<id>`) and `/glossary/level/:id` (cards + 5-question quiz). Progress in `glossary:progress` v1 (`learned`, `quizBest`). Terms link by `/glossary/level/<N>#<id>`; the DOM id is `term-<id>` because `#root` is the app's mount node. «بشنو» calls `stopActiveMetronome()` first.
- `/glossary/instrument?view=full|head|body|amp&part=<term id>`: SVG instrument map. Geometry in `features/glossary/instrument/parts.ts` (hotspot `part` = level-0 term id; tested: 44 px touch areas never overlap at 390 px), drawings in `art.tsx`, hotspots are HTML buttons over the SVG. Level-0 cards on the map get «نشانش بده».
- `/learn` and `/learn/:id`: articles in `features/learn/content/articles/` (one file each, at most 4 sections), rendered with the lesson `ContentBlockView`.

## Practice (`/practice`)
- Tabs in the URL (`features/practice/tabs.ts`, tested): `/practice` or `?exercise=<id>` → exercises (metronome + TabPlayer), `?tab=notes` → note finder, `?tab=rhythm` / `?pattern=<id>` → rhythm player.
- Exercise list order is explicit (`content/exerciseOrder.ts`: s1, s2, notes-string-6..1, notes-find-*, s3, s4; unknown prefixes last).
- **Note finder** (`features/practice/noteFinder/`): modes name→place, place→name, with your own guitar; frets 0-5, string filter, naturals only (default), 10/20 questions, no timer, no immediate repeat. Pure logic in `logic.ts` (tested). Settings + best accuracy per mode in `practice:notes` v1 (backed up). Sound only via `playPluck` after an answer; `stopActiveMetronome()` first. No microphone.
- **Rhythm patterns** (`RhythmPattern` in shared): whole slots only (`hits` = slot indexes, `slotsPerBeat` 1-4). Logic/validation/labels in `lib/practice/rhythm.ts` (tested). `RhythmPlayer` and `TabPlayer` share `usePlayerEngine.ts` (metronome scheduler, count-in, loop, stop on hidden, wake lock) and `BpmControl`; hits use `lib/audio/hit.ts`, clicks stay on whole beats. Settings in `practice:rhythm` v1 (backed up); the display-delay setting is shared with the tab player. Lesson block `{ type: "rhythm", patternId }` draws the static grid.
- **Bends and vibrato** (for stage 5; no exercise uses them yet): a `TabNote` may have `bend: { steps: 0.25 | 0.5 | 1 | 1.5, release? }` (tab shows the fretted fret + arrow labelled ¼ / ½ / full / 1½; release = arrow back down) and `vibrato: true` (wavy line, stops before the bar line). Not on open strings (validated). Labels, validation and the pitch curve (`pitchPlan`: pick, rise ≤ 0.25 s, release from mid-note, vibrato ±30 cents at 5.5 Hz once the pitch settles and ≥ 0.15 s remain) in `lib/practice/articulation.ts` (tested); `playPluck({ pitch })` follows it through the oscillators' `detune`. Room above string 1 is added only when an exercise has either. The status line names a bend's target (G→A; ¼ = G↗). Checked in headless Chrome (desktop, both themes); the sound was not heard.

## Backing tracks (`/backing`)
- `?track=<id>` (from lessons; `backingHref()`) wins, then the last track chosen (`practice:backing` v1 `selectedId`, optional, backed up), then the first in the list. Unknown ids fall through, never an error. Logic in `features/practice/backingSelect.ts` (tested).
- List order: `BACKING_ORDER` in `backingSelect.ts`; unlisted ids go last by id. The list (chords · bars · BPM) shows only with more than one track; changing track remounts the player, which stops playback.
- Lesson links to `/backing?track=` must name an existing track (`lessonContentProblems`, `backingIds`). s4-l1 links to `a7-shuffle-vamp` explicitly, so a remembered track never changes what the lesson opens.

## String direction (intentional)
- Tab: string 1 (thinnest, `e`) on the top line (`TabStaff.tsx`).
- Fretboard: string 1 at the bottom, as a guitarist sees the neck (`components/fretboard/geometry.ts`).

## Audio engine
- One shared `AudioContext` (`lib/audio/context.ts`).
- Metronome, TabPlayer and Backing Track all run on `createMetronome` (lookahead scheduler on the audio clock, `lib/audio/metronome.ts`).
- Only one engine plays at a time: `activeMetronome` in `metronome.ts`; starting one stops the others. The rhythm player runs on the same engine.
- `lib/activity.ts`: every engine (while playing) and a lesson session timer (running or paused) mark the app "busy"; the PWA update button waits for it.

## PWA (offline + install)
- `vite-plugin-pwa` (devDependency, generateSW). One manifest: `public/manifest.webmanifest` (plugin has `manifest: false`). Service worker in production builds only (`devOptions.enabled: false`).
- Precache = the whole build (91 entries, ~832 KiB on 2026-11-28, after the Glowfret rebrand). `navigateFallback: index.html` except `/assets/` and paths with an extension (`src/app/pwaConfig.ts`, tested), so a missing file is a real 404. `vercel.json` rewrites only extensionless paths for the same reason; `sw.js`, `workbox-*.js` and the manifest are real files with `no-cache`.
- Updates: `registerType: "prompt"`, never an automatic reload (`src/app/pwa.ts`: `onNeedReload` reloads only the tab that asked). Toast «نسخه‌ی جدید آماده است» (`PwaToast`), button disabled («بعد از توقف تمرین») while busy. Error-page reload activates a waiting version. One-time «برنامه آماده‌ی استفاده‌ی آفلاین است».
- Install: Chromium `beforeinstallprompt` → «نصب برنامه» in settings and «بیشتر»; iOS Safari → Share → Add to Home Screen hint, dismissal stored in `pwa:install` v1 (UI preference, not backed up). Hidden when standalone. Settings shows the version (`VERCEL_GIT_COMMIT_SHA` 7 chars, else "dev") and «بررسی نسخه‌ی جدید».
- How to test: build, serve `apps/web/dist` (e.g. `vite preview`), open, check the SW is active and caches hold the precache; stop the server and reload pages (offline); rebuild (build time changes `sw.js`), restart, `registration.update()` → toast; start an exercise → button disabled. Clean up: unregister the SW and delete caches for the test origin.

## Music content
Lesson and exercise content comes from the user's teacher. Enter the text **exactly** as given; don't rewrite or "improve" it.

## How to work and report
- Before any task, read the actual code. Don't conclude from memory or file names.
- At the end of each task, say honestly what was run and tested, and what was not seen or heard (sound, real phone, Bluetooth, reduced-motion).

## Known limitations
- `tsx` (used by `npm test`) is only declared in `apps/api`; it resolves through workspace hoisting.
- Only one backing track exists (`a7-shuffle-vamp`), so the track list on `/backing` is not shown yet. The fretboard shape on that page is always `A Minor Pentatonic` position 1, whatever the track's key.
- Stage status "locked" and the metronome's `setClick` are not used anywhere.
- **npm on Windows: drive-letter case.** From a cwd spelled `c:\…` (as VS Code opens the folder), `npm install` / `npm ls` crash inside Arborist ("reading 'location'" / "'edgesOut'"); from `C:\…` the same commands work. Run npm from an uppercase-drive shell (PowerShell `Set-Location C:\...` normalises it). Not a project bug; the build itself is guarded (see below).
- The rhythm grid scrolls sideways for wide patterns on a phone (16 sixteenths per bar don't fit 390 px); it follows the current slot while playing.
- The PWA toast and the lesson session timer bar share the space above the bottom bar; during a session the toast (disabled) covers the timer bar until closed.

## Build: duplicate React (fixed 2026-11-22)
- **Symptom:** production build showed the error page on every lazy page ("Cannot read properties of null (reading 'useSyncExternalStore' / 'useContext' / 'useRef')"); layout and menu still rendered; dev mode was fine.
- **Cause:** the `@` alias was an absolute path from `import.meta.url`. When the build was started from a cwd spelled `c:\…` (lowercase, as VS Code opens the folder), Vite's `root` was `C:/…` but the alias was `c:\…\src`. Every module reached through `@/…` (all lazy pages) got a `c:/…` id, so their `react` import resolved to a second module id and React (also react-router) was bundled twice. react-dom only sets the hook dispatcher on its own copy. It depended only on the cwd spelling, so it looked random; present since the first commit (3f74346). Vercel builds on Linux, where this case mismatch cannot occur; the deployed site was not checked.
- **Fix:** `resolve.alias` is `{ "@": "/src" }` (resolved by Vite against `root`, same spelling as every other module). Don't build the alias from `import.meta.url`/absolute paths.
- **Guard:** the `no-duplicate-modules` plugin in `vite.config.ts` fails the build if a file is bundled under ids differing only in case, or if react / react-dom / scheduler come from more than one copy. Logic in `src/app/bundleGuard.ts`, tested in `src/app/bundle.test.ts` (also checks the alias and that the plugin is wired).
- The `react` code-splitting group only makes a separate vendor chunk; it is not what keeps React single.

## Public release configuration
- The site owner must fill `feedbackEmail`, `repoUrl`, and `siteUrl` in `apps/web/src/config/site.ts`. They deliberately stay empty until supplied: no guessed email/domain/repository. Empty values hide feedback/repository links and the canonical / og:url / og:image / twitter:card tags (`src/app/siteTags.ts`, tested; scrapers need an absolute image URL). No sitemap yet.
- Share image: `public/og-image.jpg` (1200×630 JPEG, ~54 KB; `.jpg` is outside the precache globs, so offline users don't download it). Rendered once with headless Chrome from a throwaway HTML page (mark from `icons/icon-512.png`, Vazirmatn, brand tokens, A minor pentatonic on a glowing neck); no generator in the repo. Regenerate it if the mark, name or tagline changes.
- `/about` is lazy; footer links to `/about#privacy`. Unknown paths and invalid lesson/glossary-level IDs show the Persian 404. Initial lazy import failures are converted into throwing page components so the page boundary renders reliably; retry reloads the document because browsers may cache failed module imports.
- Progress backup lives in settings. Files are written with `app: "glowfret"` and named `glowfret-backup-<date>.json`; `app: "slow-bend"` (backups from before the rename) is still accepted (`LEGACY_BACKUP_APPS` in `lib/storage/backup.ts`). `format` is 1. Keep existing storage key names/prefixes. Register new progress keys in `features/settings/backupKeys.ts` with schema validation. Imports reject unknown keys, newer schemas and files over 2 MiB, migrate supported older schemas, then ask for explicit replacement confirmation. Empty backups are valid. Imported strings are never rendered as HTML.
- Persistent restore uses the adapter batch method (not normal writes that fall back to memory). It snapshots originals, frees replaced keys, and restores originals on write failure. Synchronous quota-failure rollback is tested; localStorage does not offer crash-safe or cross-tab transactions, so browser termination or simultaneous writes during restore remain limitations.
- Security headers are in `vercel.json`. CSP is deliberately deferred: audio, workers and build asset loading need a separately designed/tested policy.

## Release verification — 2026-11-21
- `npm run typecheck`, `npm test` (106 passing), `npm run build`, and `git diff --check` passed. `npm audit --json`: zero vulnerabilities; no forced dependency updates.
- Chrome headless, production preview, 390 and 1440 px, light/dark: about, settings, footer presence, unknown route, invalid lesson and glossary-level IDs, import summary/confirmation/success, visible keyboard button focus, blocked lazy chunk fallback and reload recovery checked. About screenshots inspected. JavaScript-disabled noscript text checked. Test-origin storage cleared afterward.
- Download generation/round-trip is unit-tested; automated browser download delivery was not confirmed. No axe/Lighthouse available in project; neither installed nor run. Full contrast/accessibility audit, real phone, reduced-motion, audio and Bluetooth were not tested.
- Web source has no console.log or TODO. `apps/api/src/index.ts:9` logs API startup; that app is excluded from web deployment. Content-validation panels are DEV-gated.
- Existing brand mentions (reported, not edited): Strat in `features/glossary/content/glossary/quiz-l0.ts:32`, `terms-l0.ts:118,135,153`, and a drawing comment in `features/glossary/instrument/art.tsx:2`; GuitarTuna/Fender Tune in `features/lessons/content/lessons/s1-l1.ts:60`.
- Both requested level-2 quiz explanations already existed exactly. Lesson s2-l1 duration is 30–35 minutes.
- Initial on-disk dist snapshot was 811,488 bytes (90 files); this predates this continuation and is not a reproducible pre-feature baseline. Compare final size against that snapshot only, not against an assumed clean release.
- Build emits a non-blocking Vite notice about the extensionless site-config import and its future native config loader.
