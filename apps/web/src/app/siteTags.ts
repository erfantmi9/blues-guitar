/**
 * Build-time <head> tags that need the site's absolute address (canonical, og:url, og:image).
 * Pure: used by vite.config.ts and tested in siteTags.test.ts.
 */

/** The link-preview image in public/ (1200×630, rendered from the brand mark; regenerate if the mark changes) */
export const OG_IMAGE = { path: "/og-image.png", width: 1200, height: 630 } as const;

export type HeadTag = { tag: "link" | "meta"; attrs: Record<string, string> };

/**
 * The public origin, without a trailing slash: site.siteUrl when the owner has set it, otherwise the
 * production domain Vercel gives the build (VERCEL_PROJECT_PRODUCTION_URL, a bare host). Neither = null.
 */
export function publicOrigin(siteUrl: string, vercelProductionHost: string | undefined): string | null {
  const own = siteUrl.trim().replace(/\/+$/, "");
  if (own) return own;
  const host = vercelProductionHost?.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return host ? `https://${host}` : null;
}

/**
 * canonical + og:url only from the owner's siteUrl (never a guessed address); og:image from any known origin,
 * because link-preview crawlers (Telegram, WhatsApp, …) need an absolute image URL.
 */
export function siteHeadTags(siteUrl: string, vercelProductionHost: string | undefined, imageAlt: string): HeadTag[] {
  const tags: HeadTag[] = [];
  const own = siteUrl.trim().replace(/\/+$/, "");
  if (own) {
    tags.push({ tag: "link", attrs: { rel: "canonical", href: `${own}/` } });
    tags.push({ tag: "meta", attrs: { property: "og:url", content: `${own}/` } });
  }
  const origin = publicOrigin(siteUrl, vercelProductionHost);
  if (origin) {
    const url = `${origin}${OG_IMAGE.path}`;
    tags.push(
      { tag: "meta", attrs: { property: "og:image", content: url } },
      { tag: "meta", attrs: { property: "og:image:type", content: "image/png" } },
      { tag: "meta", attrs: { property: "og:image:width", content: String(OG_IMAGE.width) } },
      { tag: "meta", attrs: { property: "og:image:height", content: String(OG_IMAGE.height) } },
      { tag: "meta", attrs: { property: "og:image:alt", content: imageAlt } },
      { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      { tag: "meta", attrs: { name: "twitter:image", content: url } },
    );
  }
  return tags;
}
