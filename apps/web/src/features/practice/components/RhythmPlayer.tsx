import { useMemo } from "react";
import type { RhythmPattern } from "@bg/shared";
import { AlertTriangle, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { playHit } from "@/lib/audio/hit";
import { faNum } from "@/lib/format";
import { RHYTHM_BPM_MAX, RHYTHM_BPM_MIN, isHit, rhythmPlayConfig, slotAt } from "@/lib/practice/rhythm";
import { RichText } from "@/features/lessons/components/RichText";
import { usePlayerEngine } from "../usePlayerEngine";
import { BpmControl } from "./BpmControl";
import { LatencySetting } from "./TabPlayer";
import { RhythmGrid } from "./RhythmGrid";
import styles from "../tabPlayer.module.css";
import rhythmStyles from "../rhythm.module.css";

type Props = {
  pattern: RhythmPattern;
  bpm: number;
  hitSound: boolean;
  loop: boolean;
  countIn: boolean;
  onBpmStep: (delta: number) => void;
  onBpmReset: () => void;
  onHitSoundChange: (on: boolean) => void;
  onLoopChange: (on: boolean) => void;
  onCountInChange: (on: boolean) => void;
  /** Shared with the TabPlayer (practice:exercises) */
  visualOffsetMs: number;
  onVisualOffsetChange: (ms: number) => void;
  onVisualOffsetStep: (delta: number) => void;
};

/**
 * Plays a rhythm pattern on the shared player engine: one tick per slot, the metronome click on
 * whole beats only, a soft woody hit on each hit slot (scheduled on the audio clock).
 */
export function RhythmPlayer(props: Props) {
  const { pattern, bpm, hitSound, loop, countIn } = props;
  const config = useMemo(() => rhythmPlayConfig(pattern, loop, countIn), [pattern, loop, countIn]);
  const { playing, view, toggle, stoppedByHidden } = usePlayerEngine(config, {
    bpm,
    visualOffsetMs: props.visualOffsetMs,
    resetKey: pattern.id,
    onScheduleTick: (pos, e) => {
      if (hitSound && isHit(pattern, slotAt(pos.beatPos, pattern.slotsPerBeat))) playHit({ at: e.time });
    },
  });

  const currentSlot = view.phase === "play" ? slotAt(view.beatPos, pattern.slotsPerBeat) : null;
  const beatsTotal = pattern.bars * pattern.beatsPerBar;

  return (
    <div className={rhythmStyles.player}>
      <div>
        <h3 className={styles.title}>
          <RichText text={pattern.title} />
        </h3>
        {pattern.description && (
          <p className={styles.description}>
            <RichText text={pattern.description} />
          </p>
        )}
      </div>

      <div className={styles.startBar}>
        <Button variant={playing ? "secondary" : "primary"} block className={styles.startBtn} onClick={toggle}>
          {playing ? <Square size={22} aria-hidden /> : <Play size={22} aria-hidden />}
          {playing ? "توقف" : countIn ? "شروع (با یک میزان شمارش)" : "شروع"}
        </Button>
      </div>

      <div className={styles.stage}>
        <RhythmGrid pattern={pattern} currentSlot={currentSlot} />
        {view.phase === "count-in" && (
          <div className={styles.countIn} aria-live="assertive">
            <span key={view.count}>{faNum(view.count)}</span>
          </div>
        )}
      </div>

      <div className={styles.status} aria-live="polite">
        {view.phase === "count-in" && "شمارش ورودی…"}
        {view.phase === "play" &&
          `میزان ${faNum(Math.floor(view.beatPos / pattern.beatsPerBar) + 1)} از ${faNum(pattern.bars)}` +
            ` · ضرب ${faNum((Math.floor(view.beatPos) % pattern.beatsPerBar) + 1)}` +
            (loop && view.loopIndex > 0 ? ` · دور ${faNum(view.loopIndex + 1)}` : "")}
        {view.phase === "finished" && "تمام شد. دوباره؟"}
        {view.phase === "idle" && `${faNum(pattern.bars)} میزان · ${faNum(pattern.beatsPerBar)} ضرب در میزان · ${faNum(beatsTotal)} ضرب`}
      </div>

      {stoppedByHidden && (
        <p className={styles.notice} role="status">
          <AlertTriangle size={18} aria-hidden />
          پخش متوقف شد چون صفحه از دید خارج شد.
        </p>
      )}

      <BpmControl
        bpm={bpm}
        min={RHYTHM_BPM_MIN}
        max={RHYTHM_BPM_MAX}
        defaultBpm={pattern.bpmDefault}
        onStep={props.onBpmStep}
        onReset={props.onBpmReset}
      />

      <div className={styles.toggles}>
        <label className={styles.toggle}>
          <input type="checkbox" checked={hitSound} onChange={(e) => props.onHitSoundChange(e.target.checked)} />
          صدای ضربه‌ها
        </label>
        <label className={styles.toggle}>
          <input type="checkbox" checked={loop} onChange={(e) => props.onLoopChange(e.target.checked)} />
          تکرار (حلقه)
        </label>
        <label className={styles.toggle}>
          <input type="checkbox" checked={countIn} onChange={(e) => props.onCountInChange(e.target.checked)} disabled={playing} />
          یک میزان شمارش ورودی
        </label>
      </div>

      <LatencySetting value={props.visualOffsetMs} onChange={props.onVisualOffsetChange} onStep={props.onVisualOffsetStep} />
    </div>
  );
}
