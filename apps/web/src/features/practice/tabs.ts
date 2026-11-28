/** Tabs of the practice page, from the URL. Pure, so the link rules are unit-tested. */

export const PRACTICE_TABS = ["exercises", "notes", "rhythm"] as const;
export type PracticeTab = (typeof PRACTICE_TABS)[number];

/**
 * ?tab=notes|rhythm wins; otherwise ?pattern=<id> means rhythm; anything else (including the
 * existing ?exercise=<id> links from lessons) is the exercises tab.
 */
export function practiceTab(params: URLSearchParams): PracticeTab {
  const t = params.get("tab");
  if (t === "notes" || t === "rhythm" || t === "exercises") return t;
  if (params.has("pattern")) return "rhythm";
  return "exercises";
}

/** Links used by lessons */
export const noteFinderHref = "/practice?tab=notes";
export const rhythmHref = (patternId: string) => `/practice?tab=rhythm&pattern=${encodeURIComponent(patternId)}`;
