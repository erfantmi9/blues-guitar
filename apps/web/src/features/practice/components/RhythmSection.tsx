import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { Card } from "@/components/ui/Card";
import { faNum } from "@/lib/format";
import { RichText } from "@/features/lessons/components/RichText";
import { getRhythm, rhythmPatterns, rhythmProblems } from "../content/rhythmPatterns";
import { useExerciseSettings } from "../exerciseSettings";
import { useRhythmSettings } from "../rhythmSettings";
import { RhythmPlayer } from "./RhythmPlayer";
import styles from "../tabPlayer.module.css";

/** Rhythm patterns list + player. Deep link: /practice?tab=rhythm&pattern=<id> (or just ?pattern=<id>). */
export function RhythmSection() {
  const { settings, select, stepBpm, resetBpm, setHitSound, setLoop, setCountIn } = useRhythmSettings();
  // The display-delay setting is shared with the tab player
  const { settings: ex, setVisualOffsetMs, stepVisualOffsetMs } = useExerciseSettings();
  const [params, setParams] = useSearchParams();

  const fromUrl = getRhythm(params.get("pattern"));
  const selected = fromUrl ?? getRhythm(settings.selectedId) ?? rhythmPatterns[0];

  useEffect(() => {
    if (fromUrl && settings.selectedId !== fromUrl.id) select(fromUrl.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromUrl?.id]);

  const choose = (id: string) => {
    select(id);
    setParams({ tab: "rhythm", pattern: id }, { replace: true });
  };

  return (
    <section className={styles.section} aria-labelledby="rhythm-title">
      <h2 id="rhythm-title" className={styles.sectionTitle}>
        الگوهای ریتم
      </h2>

      {import.meta.env.DEV && rhythmProblems.length > 0 && (
        <Card className={styles.devErrors} role="alert">
          <strong>خطای محتوای الگوهای ریتم (فقط در حالت توسعه دیده می‌شود)</strong>
          {rhythmProblems.map((p) => (
            <div key={p.file} dir="ltr">
              <code>
                {p.file} ({p.id})
              </code>
              <ul>
                {p.problems.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          ))}
        </Card>
      )}

      <div className={styles.list} role="list">
        {rhythmPatterns.map((p) => (
          <button
            key={p.id}
            type="button"
            role="listitem"
            className={styles.listItem}
            aria-current={p.id === selected?.id ? "true" : undefined}
            onClick={() => choose(p.id)}
          >
            <span className={styles.listTitle}>
              <RichText text={p.title} />
            </span>
            <span className={styles.listMeta}>
              {faNum(p.bars)} میزان {faNum(p.beatsPerBar)}/{faNum(4)} · {faNum(p.bpmDefault)} <bdi dir="ltr">BPM</bdi>
            </span>
          </button>
        ))}
      </div>

      {selected ? (
        <Card>
          <RhythmPlayer
            key={selected.id}
            pattern={selected}
            bpm={settings.bpmById[selected.id] ?? selected.bpmDefault}
            hitSound={settings.hitSound}
            loop={settings.loop}
            countIn={settings.countIn}
            onBpmStep={(d) => stepBpm(selected.id, d, selected.bpmDefault)}
            onBpmReset={() => resetBpm(selected.id)}
            onHitSoundChange={setHitSound}
            onLoopChange={setLoop}
            onCountInChange={setCountIn}
            visualOffsetMs={ex.visualOffsetMs}
            onVisualOffsetChange={setVisualOffsetMs}
            onVisualOffsetStep={stepVisualOffsetMs}
          />
        </Card>
      ) : (
        <Card>هنوز الگویی وجود ندارد.</Card>
      )}
    </section>
  );
}
