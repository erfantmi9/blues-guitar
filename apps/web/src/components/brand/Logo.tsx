import type { CSSProperties } from "react";
import { site } from "@/config/site";
import { MARK_COMPACT, MARK_FULL, MARK_VIEWBOX, type BrandColor, type MarkShape } from "./markGeometry";
import styles from "./Logo.module.css";

type Props = {
  /** full = mark + wordmark; mark = the symbol only (small places) */
  variant?: "full" | "mark";
  /** Height of the mark in px (the wordmark scales with it) */
  size?: number;
  /** The ring around the note brightens once when it first appears (opacity only; off under prefers-reduced-motion) */
  animate?: boolean;
  /** On narrow screens show only the mark; the name stays readable for screen readers */
  compact?: boolean;
  className?: string;
};

const token = (c: BrandColor) => `var(--brand-${c})`;

/** Glowfret mark: amber tile, fretboard grid, one cream note. Geometry in markGeometry.ts (shared with public/ icons). */
export function LogoMark({ size = 32, animate = false }: { size?: number; animate?: boolean }) {
  // 32 px and smaller: the compact drawing stays readable
  const shapes = size <= 32 ? MARK_COMPACT : MARK_FULL;
  return (
    <svg
      viewBox={`0 0 ${MARK_VIEWBOX} ${MARK_VIEWBOX}`}
      width={size}
      height={size}
      className={styles.mark}
      aria-hidden
      focusable="false"
    >
      {shapes.map((s, i) => (
        <Shape key={i} s={s} animate={animate} />
      ))}
    </svg>
  );
}

function Shape({ s, animate }: { s: MarkShape; animate: boolean }) {
  if (s.kind === "rect") return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={token(s.fill)} />;
  if (s.kind === "line")
    return <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={token(s.stroke)} strokeWidth={s.width} opacity={s.opacity} />;
  return (
    <circle
      cx={s.cx}
      cy={s.cy}
      r={s.r}
      fill={s.fill ? token(s.fill) : "none"}
      stroke={s.stroke ? token(s.stroke) : undefined}
      strokeWidth={s.width}
      opacity={s.opacity}
      className={animate && s.part === "ring" ? styles.glow : undefined}
    />
  );
}

/** Mark + «Glowfret» wordmark («Glow» in the text color, «fret» in the accent text color) */
export function Logo({ variant = "full", size = 32, animate = false, compact = false, className = "" }: Props) {
  return (
    // The outer span keeps the page direction, so callers' logical positioning (inset-inline-*) is unchanged;
    // the inner lockup is LTR: mark left of the wordmark, never mirrored.
    <span className={`${styles.root} ${compact ? styles.compact : ""} ${className}`} style={{ "--logo-size": `${size}px` } as CSSProperties}>
      <span className={styles.logo} dir="ltr">
        <LogoMark size={size} animate={animate} />
        {variant === "full" ? (
          <span className={styles.word}>
            Glow<span className={styles.accent}>fret</span>
          </span>
        ) : (
          <span className={styles.srOnly}>{site.name}</span>
        )}
      </span>
    </span>
  );
}

/** The site name inside Persian text: left-to-right, body font (not the mono font of `...` spans) */
export function BrandName() {
  return (
    <bdi dir="ltr" className={styles.name}>
      {site.name}
    </bdi>
  );
}
