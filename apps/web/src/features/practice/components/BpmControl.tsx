import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { faNum } from "@/lib/format";
import styles from "../tabPlayer.module.css";

const STEPS = [-5, -1, +1, +5];

type Props = {
  bpm: number;
  min: number;
  max: number;
  defaultBpm: number;
  /** Relative tempo change (+/-), applied to the latest stored value */
  onStep: (delta: number) => void;
  onReset: () => void;
};

/** Tempo row shared by the TabPlayer and the RhythmPlayer: −5 −1 [BPM] +1 +5 and a reset to the default */
export function BpmControl({ bpm, min, max, defaultBpm, onStep, onReset }: Props) {
  return (
    <div className={styles.bpmRow}>
      <div className={styles.bpmSteps} dir="ltr">
        {STEPS.slice(0, 2).map((s) => (
          <button key={s} type="button" className={styles.stepBtn} onClick={() => onStep(s)} disabled={bpm <= min}>
            −{faNum(Math.abs(s))}
          </button>
        ))}
        <output className={styles.bpmValue}>
          {faNum(bpm)}
          <small>
            <bdi dir="ltr">BPM</bdi>
          </small>
        </output>
        {STEPS.slice(2).map((s) => (
          <button key={s} type="button" className={styles.stepBtn} onClick={() => onStep(s)} disabled={bpm >= max}>
            +{faNum(s)}
          </button>
        ))}
      </div>
      <Button variant="ghost" onClick={onReset} disabled={bpm === defaultBpm} title="بازنشانی تمپو">
        <RotateCcw size={16} aria-hidden />
        پیش‌فرض ({faNum(defaultBpm)})
      </Button>
    </div>
  );
}
