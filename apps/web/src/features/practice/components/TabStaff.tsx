import { useLayoutEffect, useRef } from "react";
import type { TabExercise, TabNote } from "@bg/shared";
import { playPluck } from "@/lib/audio/pluck";
import { faNum } from "@/lib/format";
import { frequencyAt } from "@/lib/music";
import { activeNotesAt, bendLabel, exerciseLengthBeats, pitchPlan } from "@/lib/practice";
import type { PlayerView } from "../useTabPlayer";
import styles from "../tabPlayer.module.css";

// Fixed pixel geometry (not viewBox scaling) so note size stays the same on phones; wide exercises scroll
/** Pixel space per note: whole-beat exercises 64px per beat; subdivided ones 44px per note, so boxes don't overlap */
const beatWidth = (subdivisions: number) => (subdivisions > 1 ? 44 * subdivisions : 64);
const PAD_L = 34;
/** y of the beat numbers; string 1 sits at TOP, lower when bends / vibrato need room above it */
const BEAT_NUM_Y = 16;
const TOP = 34;
/** Extra room above string 1 for a bend arrow + label or a vibrato line */
const ARTICULATION_ROOM = 26;
const GAP = 30;
const STRING_NAMES = ["e", "B", "G", "D", "A", "E"]; // index = string - 1

/** Wavy vibrato line from (x0, y0), about `width` px long, in 8 px waves (relative path: one `q` then `t`s) */
function wavePath(x0: number, y0: number, width: number): string {
  const waves = Math.max(2, Math.floor(width / 8));
  return `M ${x0} ${y0} q 2 -3 4 0` + " t 4 0".repeat(waves * 2 - 1);
}

/**
 * Bend arrow, vibrato line and their screen-reader text, drawn next to a note (note centre = 0,0; box ±15 × ±13).
 * `end` = how far right (px) the drawing may reach: short of the next note's box and of the bar line.
 */
function Articulation({ note, end }: { note: TabNote; end: number }) {
  const { bend, vibrato } = note;
  if (!bend && !vibrato) return null;
  const vibratoX = bend ? (bend.release ? 46 : 32) : -10;
  const vibratoY = bend && !bend.release ? -27 : -21;
  return (
    <g className={styles.articulation}>
      {bend && (
        <>
          {/* Up from the box to the bent pitch */}
          <path d="M 15 -4 Q 26 -4 26 -21" className={styles.bendLine} />
          <path d="M 22 -20 L 26 -28 L 30 -20 Z" className={styles.bendHead} />
          <text x={26} y={-33} textAnchor="middle" className={styles.bendLabel}>
            {bendLabel(bend.steps)}
          </text>
          {bend.release && (
            <>
              {/* ...and back down to the fretted pitch */}
              <path d="M 30 -25 Q 40 -25 40 -10" className={styles.bendLine} />
              <path d="M 36 -11 L 40 -3 L 44 -11 Z" className={styles.bendHead} />
            </>
          )}
        </>
      )}
      {vibrato && <path d={wavePath(vibratoX, vibratoY, Math.max(16, end - vibratoX))} className={styles.vibrato} />}
    </g>
  );
}

/** Screen-reader description of a note, e.g. «فرت ۷، بند full و برگشت، ویبراتو» */
function noteDescription(n: TabNote): string {
  const parts = [`سیم ${faNum(n.string)}، فرت ${faNum(n.fret)}`];
  if (n.bend) parts.push(`بند ${bendLabel(n.bend.steps)}${n.bend.release ? " و برگشت" : ""}`);
  if (n.vibrato) parts.push("ویبراتو");
  return parts.join("، ");
}

type Props = {
  exercise: TabExercise;
  view: PlayerView;
  subdivisions: number;
  reducedMotion: boolean;
};

export function TabStaff({ exercise, view, subdivisions, reducedMotion }: Props) {
  const total = exerciseLengthBeats(exercise);
  const beatW = beatWidth(subdivisions);
  const x = (pos: number) => PAD_L + beatW / 2 + pos * beatW;
  const width = x(total) + 10;
  // Standard tab: string 1 (thinnest, e) on the top line, string 6 (thickest, E) on the bottom.
  // Display only; the data (string: 1..6) and the fretboard (string 1 at the bottom) are unchanged.
  const top = TOP + (exercise.notes.some((n) => n.bend || n.vibrato) ? ARTICULATION_ROOM : 0);
  const y = (string: number) => top + (string - 1) * GAP;
  const bottom = y(6);
  const H = bottom + 22;
  // Right limit for a note's vibrato line, relative to the note: before the next note's box (which starts 15 px
  // left of the note's end) and before the bar line that closes the note's bar (half a beat left of it)
  const barLineX = (beat: number) => PAD_L + beat * beatW;
  const articulationEnd = (n: TabNote) => {
    const barEnd = (Math.floor(n.beat / exercise.beatsPerBar) + 1) * exercise.beatsPerBar;
    return Math.min(n.durationBeats * beatW - 22, barLineX(barEnd) - x(n.beat) - 8);
  };
  const scrollRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<SVGGElement>(null);

  const beatPos = view.phase === "play" ? view.beatPos : null;
  const active = beatPos === null ? [] : activeNotesAt(exercise.notes, beatPos);
  const isPast = (n: TabNote) => beatPos !== null && n.beat + n.durationBeats <= beatPos + 1e-9;

  // Playhead: each tick, snap to the exact event position, then (unless reduced motion)
  // glide linearly to the next tick over one tick length. Each tick re-aligns it to the music.
  useLayoutEffect(() => {
    const head = headRef.current;
    const box = scrollRef.current;
    if (!head || !box) return;
    const place = (px: number, seconds: number) => {
      head.style.transition = "none";
      head.style.transform = `translateX(${px}px)`;
      if (seconds > 0) {
        void head.getBoundingClientRect(); // apply the jump before starting the glide
        head.style.transition = `transform ${seconds}s linear`;
      }
    };

    let at: number;
    if (view.phase === "play") {
      at = x(view.beatPos);
      if (reducedMotion) place(at, 0);
      else {
        place(at, view.secondsPerTick);
        head.style.transform = `translateX(${x(view.beatPos + 1 / subdivisions)}px)`;
      }
    } else {
      at = view.phase === "finished" ? x(total) : x(0);
      place(at, 0);
    }

    // Auto-scroll: keep the playhead in view (about a third from the left)
    const left = box.scrollLeft;
    const w = box.clientWidth;
    if (at < left + 24 || at > left + w * 0.7) {
      box.scrollTo({ left: Math.max(0, at - w * 0.3), behavior: reducedMotion ? "auto" : "smooth" });
    }
  }, [view, subdivisions, reducedMotion, total]);

  return (
    <div ref={scrollRef} className={styles.tabScroll} dir="ltr">
      <svg width={width} height={H} className={styles.tabSvg} role="img" aria-label={`تب: ${exercise.title}`}>
        {/* Beat numbers within each bar */}
        {Array.from({ length: total }, (_, b) => (
          <text key={b} x={x(b)} y={BEAT_NUM_Y} textAnchor="middle" className={styles.beatNum}>
            {faNum((b % exercise.beatsPerBar) + 1)}
          </text>
        ))}

        {/* String lines + names */}
        {[1, 2, 3, 4, 5, 6].map((s) => (
          <g key={s}>
            <text x={12} y={y(s)} dominantBaseline="central" textAnchor="middle" className={styles.stringName}>
              {STRING_NAMES[s - 1]}
            </text>
            <line x1={PAD_L} x2={width - 10} y1={y(s)} y2={y(s)} className={styles.tabLine} />
          </g>
        ))}

        {/* Bar lines; the end has a double line */}
        {Array.from({ length: exercise.bars + 1 }, (_, b) => {
          const bx = PAD_L + b * exercise.beatsPerBar * beatW;
          return <line key={b} x1={bx} x2={bx} y1={y(6)} y2={y(1)} className={styles.barLine} />;
        })}
        <line x1={width - 10} x2={width - 10} y1={y(6)} y2={y(1)} className={styles.barLineEnd} />

        {/* Notes */}
        {exercise.notes.map((n, i) => {
          const isActive = active.includes(n);
          return (
            <g
              key={i}
              transform={`translate(${x(n.beat)} ${y(n.string)})`}
              className={styles.note}
              data-state={isActive ? "active" : isPast(n) ? "past" : undefined}
              onClick={() =>
                playPluck(frequencyAt(n.string, n.fret), {
                  pitch: n.bend || n.vibrato ? pitchPlan(n, (n.durationBeats * 60) / exercise.bpmDefault) : undefined,
                })
              }
            >
              <title>{noteDescription(n)}</title>
              <Articulation note={n} end={articulationEnd(n)} />
              <g className={styles.noteInner}>
                <rect x={-15} y={-13} width={30} height={26} rx={7} />
                {/* Fret number in Latin digits, as in standard tab: the Persian zero (۰) looks like a dot */}
                <text dominantBaseline="central" textAnchor="middle">
                  {n.fret}
                </text>
              </g>
            </g>
          );
        })}

        {/* Playhead */}
        <g ref={headRef} className={styles.playhead} data-visible={view.phase !== "idle" || undefined}>
          <line x1={0} x2={0} y1={top - 26} y2={bottom + 14} />
        </g>
      </svg>
    </div>
  );
}
