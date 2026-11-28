/**
 * Rhythm pattern logic. No React or DOM dependency (unit-tested).
 * Positions are whole slots (integers), never fractions of a beat.
 */
import type { RhythmPattern, SlotsPerBeat } from "@bg/shared";
import type { PlayConfig } from "./index";

/** BPM range of the rhythm player (narrower than the metronome's) */
export const RHYTHM_BPM_MIN = 40;
export const RHYTHM_BPM_MAX = 160;
export const clampRhythmBpm = (bpm: number) =>
  Math.min(RHYTHM_BPM_MAX, Math.max(RHYTHM_BPM_MIN, Math.round(Number.isFinite(bpm) ? bpm : RHYTHM_BPM_MIN)));

export const totalSlots = (p: Pick<RhythmPattern, "bars" | "beatsPerBar" | "slotsPerBeat">) => p.bars * p.beatsPerBar * p.slotsPerBeat;

export function validateRhythm(p: RhythmPattern): string[] {
  const out: string[] = [];
  if (!p.id) out.push("id is empty");
  if (!p.title) out.push("title is empty");
  if (!Number.isInteger(p.beatsPerBar) || p.beatsPerBar < 2 || p.beatsPerBar > 7) out.push(`beatsPerBar must be 2 to 7 (${p.beatsPerBar})`);
  if (!Number.isInteger(p.bars) || p.bars < 1) out.push(`bars must be a positive integer (${p.bars})`);
  if (![1, 2, 3, 4].includes(p.slotsPerBeat)) out.push(`slotsPerBeat must be 1, 2, 3 or 4 (${p.slotsPerBeat})`);
  if (!(Number.isInteger(p.bpmDefault) && p.bpmDefault >= RHYTHM_BPM_MIN && p.bpmDefault <= RHYTHM_BPM_MAX))
    out.push(`bpmDefault must be an integer ${RHYTHM_BPM_MIN} to ${RHYTHM_BPM_MAX} (${p.bpmDefault})`);
  if (!Array.isArray(p.hits) || p.hits.length === 0) {
    out.push("no hits");
    return out;
  }
  const total = totalSlots(p);
  p.hits.forEach((h, i) => {
    if (!Number.isInteger(h)) out.push(`hit ${i}: must be a whole slot number (${h})`);
    else if (h < 0 || h >= total) out.push(`hit ${i}: slot ${h} is outside 0..${total - 1}`);
    if (i > 0 && !(h > p.hits[i - 1]!)) out.push(`hit ${i}: hits must be ascending without repeats (${p.hits[i - 1]} then ${h})`);
  });
  return out;
}

/** Count syllables for one beat, by slots per beat (the number is the beat; English as musicians count) */
export function beatSyllables(beat: number, slotsPerBeat: SlotsPerBeat): string[] {
  const n = String(beat);
  switch (slotsPerBeat) {
    case 1:
      return [n];
    case 2:
      return [n, "&"];
    case 3:
      return [n, "trip", "let"];
    case 4:
      return [n, "e", "&", "a"];
  }
}

/** Count labels for every slot of one bar: 2 slots per beat in 4/4 → 1 & 2 & 3 & 4 & */
export const barLabels = (beatsPerBar: number, slotsPerBeat: SlotsPerBeat): string[] =>
  Array.from({ length: beatsPerBar }, (_, b) => beatSyllables(b + 1, slotsPerBeat)).flat();

/** Player config for the shared engine: one tick per slot */
export const rhythmPlayConfig = (p: RhythmPattern, loop: boolean, countIn: boolean): PlayConfig => ({
  beatsPerBar: p.beatsPerBar,
  totalBeats: p.bars * p.beatsPerBar,
  subdivisions: p.slotsPerBeat,
  loop,
  countInBars: countIn ? 1 : 0,
});

/** Slot index for a position in beats (from the engine); rounded because ticks are exact slots */
export const slotAt = (beatPos: number, slotsPerBeat: number) => Math.round(beatPos * slotsPerBeat);

export const isHit = (p: Pick<RhythmPattern, "hits">, slot: number) => p.hits.includes(slot);
