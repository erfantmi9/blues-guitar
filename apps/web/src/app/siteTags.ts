/**
 * Head tags that need the final public address (site.siteUrl). Pure, used by vite.config.ts and tested.
 * Link-preview scrapers (Telegram, WhatsApp, X…) need an absolute og:image URL, so nothing is emitted
 * until the address is set: no guessed domain.
 */

/** The share image in public/ (1200×630 JPEG; not precached by the service worker) */
export const OG_IMAGE = { path: "og-image.jpg", width: 1200, height: 630, alt: "Glowfret: گیتار بلوز، قدم‌به‌قدم" } as const;

export type HeadTag = { tag: "link" | "meta"; attrs: Record<string, string> };

export function siteUrlHeadTags(siteUrl: string): HeadTag[] {
  if (!siteUrl.trim()) return [];
  const url = `${siteUrl.trim().replace(/\/+$/, "")}/`;
  return [
    { tag: "link", attrs: { rel: "canonical", href: url } },
    { tag: "meta", attrs: { property: "og:url", content: url } },
    { tag: "meta", attrs: { property: "og:image", content: url + OG_IMAGE.path } },
    { tag: "meta", attrs: { property: "og:image:type", content: "image/jpeg" } },
    { tag: "meta", attrs: { property: "og:image:width", content: String(OG_IMAGE.width) } },
    { tag: "meta", attrs: { property: "og:image:height", content: String(OG_IMAGE.height) } },
    { tag: "meta", attrs: { property: "og:image:alt", content: OG_IMAGE.alt } },
    { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
    { tag: "meta", attrs: { name: "twitter:image", content: url + OG_IMAGE.path } },
  ];
}
