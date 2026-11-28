import { getAudioContext } from "./context";

/**
 * A soft, woody hit for rhythm patterns (Web Audio only, no file): a triangle at ~660Hz with a
 * fast decay, lower and rounder than the metronome click (1100/1760Hz) so the two are easy to tell apart.
 */
export function playHit({ at, volume = 0.5 }: { at?: number; volume?: number } = {}): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const t = Math.max(ctx.currentTime, at ?? 0);

  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(660, t);
  // A small downward pitch drop makes it sound like a wood block rather than a beep
  osc.frequency.exponentialRampToValueAtTime(520, t + 0.08);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.14);
  osc.onended = () => gain.disconnect();
}
