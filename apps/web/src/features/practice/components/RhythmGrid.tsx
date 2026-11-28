import { useLayoutEffect, useRef } from "react";
import type { RhythmPattern } from "@bg/shared";
import { faNum } from "@/lib/format";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { barLabels, isHit } from "@/lib/practice/rhythm";
import styles from "../rhythm.module.css";

type Props = {
  pattern: RhythmPattern;
  /** Slot being heard now (from the player's audio-clock callback); null/undefined = static grid */
  currentSlot?: number | null;
};

/**
 * One row per bar, one group per beat (slotsPerBeat cells). Hit = filled cell, rest = faint cell.
 * Count labels under the cells (1 & 2 &, 1 trip let, 1 e & a…). Always left-to-right, like music.
 */
export function RhythmGrid({ pattern, currentSlot }: Props) {
  const { bars, beatsPerBar, slotsPerBeat } = pattern;
  const labels = barLabels(beatsPerBar, slotsPerBeat);
  const perBar = beatsPerBar * slotsPerBeat;
  const hitCount = pattern.hits.length;
  const boxRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Wide patterns (e.g. sixteenths on a phone) scroll sideways: keep the slot being heard in view
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (currentSlot == null || !box || box.scrollWidth <= box.clientWidth) return;
    const cell = box.querySelector<HTMLElement>("[data-current]");
    if (!cell) return;
    const left = cell.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
    if (left < box.scrollLeft + 16 || left + cell.offsetWidth > box.scrollLeft + box.clientWidth - 16) {
      box.scrollTo({ left: Math.max(0, left - box.clientWidth / 3), behavior: reducedMotion ? "auto" : "smooth" });
    }
  }, [currentSlot, reducedMotion]);

  return (
    <div ref={boxRef} className={styles.grid} dir="ltr" role="img" aria-label={`${faNum(bars)} میزان ${faNum(beatsPerBar)} ضربی، ${faNum(hitCount)} ضربه`}>
      {Array.from({ length: bars }, (_, bar) => (
        <div key={bar} className={styles.bar} aria-hidden>
          <span className={styles.barNum}>{faNum(bar + 1)}</span>
          <div className={styles.beats}>
            {Array.from({ length: beatsPerBar }, (_, beat) => (
              <div key={beat} className={styles.beat}>
                {Array.from({ length: slotsPerBeat }, (_, part) => {
                  const slot = bar * perBar + beat * slotsPerBeat + part;
                  const i = beat * slotsPerBeat + part;
                  return (
                    <div key={part} className={styles.slot}>
                      <span
                        className={styles.cell}
                        data-hit={isHit(pattern, slot) || undefined}
                        data-current={slot === currentSlot || undefined}
                        data-beat={part === 0 || undefined}
                      />
                      <span className={styles.label} data-beat={part === 0 || undefined}>
                        {labels[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
