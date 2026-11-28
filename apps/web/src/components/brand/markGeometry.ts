/**
 * Glowfret mark: an amber tile with a small fretboard grid (nut, strings, frets) and one cream note.
 * Pure data, shared by the Logo component, the static icons in public/ (favicon.svg, icons/*.png) and the
 * brand test. viewBox is always 0 0 120 120. Draw order = array order.
 *
 * Colors are role names: the component maps them to var(--brand-*) tokens; the static files get the hex values
 * of the same tokens, read from styles/global.css (brandColorsFromCss), so the numbers live only there.
 */
export type BrandColor = "amber" | "ink" | "cream";

export type MarkShape =
  | { kind: "rect"; x: number; y: number; w: number; h: number; rx: number; fill: BrandColor; part?: "tile" }
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number; stroke: BrandColor; width: number; opacity?: number }
  | { kind: "circle"; cx: number; cy: number; r: number; fill?: BrandColor; stroke?: BrandColor; width?: number; opacity?: number; part?: "ring" };

export const BRAND_COLORS: readonly BrandColor[] = ["amber", "ink", "cream"];

/** The --brand-* token values from the text of styles/global.css (throws if one is missing) */
export function brandColorsFromCss(css: string): Record<BrandColor, string> {
  const out = {} as Record<BrandColor, string>;
  for (const c of BRAND_COLORS) {
    const m = css.match(new RegExp(`--brand-${c}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
    if (!m) throw new Error(`--brand-${c} not found in global.css`);
    out[c] = m[1]!.toUpperCase();
  }
  return out;
}

export const MARK_VIEWBOX = 120;

const TILE: MarkShape = { kind: "rect", x: 0, y: 0, w: 120, h: 120, rx: 27, fill: "amber", part: "tile" };

const string = (x: number, width: number, y1: number, y2: number): MarkShape => ({ kind: "line", x1: x, y1, x2: x, y2, stroke: "ink", width });
const fret = (y: number, x1: number, x2: number, width: number, opacity: number): MarkShape => ({
  kind: "line",
  x1,
  y1: y,
  x2,
  y2: y,
  stroke: "ink",
  width,
  opacity,
});

/** Full mark (header, hero, app icons) */
export const MARK_FULL: readonly MarkShape[] = [
  TILE,
  { kind: "rect", x: 28, y: 18, w: 64, h: 5, rx: 2, fill: "ink" }, // nut
  string(38, 3.4, 23, 98),
  string(60, 2.6, 23, 98),
  string(82, 1.8, 23, 98),
  fret(44, 28, 92, 2.4, 0.45),
  fret(64, 28, 92, 2.4, 0.45),
  fret(84, 28, 92, 2.4, 0.45),
  { kind: "circle", cx: 82, cy: 74, r: 15, stroke: "ink", width: 2, opacity: 0.3, part: "ring" },
  { kind: "circle", cx: 82, cy: 74, r: 9.5, fill: "cream" },
];

/** Compact mark for 32 px and smaller (favicon): fewer, thicker lines, a bigger note, no nut or ring */
export const MARK_COMPACT: readonly MarkShape[] = [
  TILE,
  string(42, 7, 16, 104),
  string(78, 5, 16, 104),
  fret(48, 24, 96, 6, 0.55),
  fret(78, 24, 96, 6, 0.55),
  { kind: "circle", cx: 78, cy: 63, r: 15, fill: "cream" },
];

const n = (v: number) => String(+v.toFixed(3));

export type MarkSvgOptions = {
  /** square = no rounded corners (maskable and apple-touch icons fill the whole canvas) */
  tile?: "rounded" | "square";
  /** Scale everything except the tile around the center (maskable safe zone) */
  contentScale?: number;
  /** Output size attributes; omitted = only the viewBox */
  size?: number;
};

/** The mark as a standalone SVG string with fixed colors (for the static icon files) */
export function markSvg(shapes: readonly MarkShape[], colors: Record<BrandColor, string>, opts: MarkSvgOptions = {}): string {
  const { tile = "rounded", contentScale = 1, size } = opts;
  const c = (k: BrandColor) => colors[k];
  const op = (o?: number) => (o === undefined ? "" : ` opacity="${n(o)}"`);
  const body: string[] = [];
  const content: string[] = [];
  for (const s of shapes) {
    let el: string;
    if (s.kind === "rect") {
      const rx = s.part === "tile" && tile === "square" ? 0 : s.rx;
      el = `<rect x="${n(s.x)}" y="${n(s.y)}" width="${n(s.w)}" height="${n(s.h)}"${rx ? ` rx="${n(rx)}"` : ""} fill="${c(s.fill)}"/>`;
    } else if (s.kind === "line") {
      el = `<line x1="${n(s.x1)}" y1="${n(s.y1)}" x2="${n(s.x2)}" y2="${n(s.y2)}" stroke="${c(s.stroke)}" stroke-width="${n(s.width)}"${op(s.opacity)}/>`;
    } else {
      const fill = s.fill ? c(s.fill) : "none";
      const stroke = s.stroke ? ` stroke="${c(s.stroke)}" stroke-width="${n(s.width ?? 1)}"` : "";
      el = `<circle cx="${n(s.cx)}" cy="${n(s.cy)}" r="${n(s.r)}" fill="${fill}"${stroke}${op(s.opacity)}/>`;
    }
    (s.kind === "rect" && s.part === "tile" ? body : content).push(el);
  }
  const half = MARK_VIEWBOX / 2;
  const inner =
    contentScale === 1
      ? content.join("")
      : `<g transform="translate(${n(half)} ${n(half)}) scale(${n(contentScale)}) translate(${n(-half)} ${n(-half)})">${content.join("")}</g>`;
  const dims = size ? ` width="${size}" height="${size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK_VIEWBOX} ${MARK_VIEWBOX}"${dims}>${body.join("")}${inner}</svg>`;
}
