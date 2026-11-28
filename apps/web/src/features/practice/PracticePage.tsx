import type { KeyboardEvent } from "react";
import { useSearchParams } from "react-router";
import { PageHeader } from "@/components/ui/PageHeader";
import { ExercisesSection } from "./components/ExercisesSection";
import { Metronome } from "./components/Metronome";
import { RhythmSection } from "./components/RhythmSection";
import { NoteFinder } from "./noteFinder/NoteFinder";
import { practiceTab, PRACTICE_TABS, type PracticeTab } from "./tabs";
import styles from "./tabs.module.css";

const LABELS: Record<PracticeTab, string> = { exercises: "تمرین‌ها", notes: "نت‌یاب", rhythm: "ریتم" };

/**
 * Practice studio. Tabs live in the URL so lessons can link to them:
 * /practice (or ?exercise=<id>) → exercises, ?tab=notes → note finder, ?tab=rhythm (or ?pattern=<id>) → rhythm.
 */
export function PracticePage() {
  const [params, setParams] = useSearchParams();
  const tab = practiceTab(params);

  const go = (t: PracticeTab) => setParams(t === "exercises" ? {} : { tab: t }, { replace: true });
  const onKey = (e: KeyboardEvent) => {
    const i = PRACTICE_TABS.indexOf(tab);
    // RTL: the right arrow goes to the previous tab
    const step = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = PRACTICE_TABS[(i + step + PRACTICE_TABS.length) % PRACTICE_TABS.length]!;
    go(next);
    requestAnimationFrame(() => document.getElementById(`practice-tab-${next}`)?.focus());
  };

  return (
    <>
      <PageHeader title="استودیوی تمرین" subtitle="مترونوم، تمرین‌های تب، نت‌یاب و ریتم" />
      <div role="tablist" aria-label="بخش‌های تمرین" className={styles.tabs} onKeyDown={onKey}>
        {PRACTICE_TABS.map((t) => (
          <button
            key={t}
            id={`practice-tab-${t}`}
            type="button"
            role="tab"
            aria-selected={t === tab}
            aria-controls={`practice-panel-${t}`}
            tabIndex={t === tab ? 0 : -1}
            className={styles.tab}
            onClick={() => go(t)}
          >
            {LABELS[t]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`practice-panel-${tab}`} aria-labelledby={`practice-tab-${tab}`} className={styles.panel}>
        {tab === "exercises" && (
          <>
            <Metronome />
            <ExercisesSection />
          </>
        )}
        {tab === "notes" && <NoteFinder />}
        {tab === "rhythm" && <RhythmSection />}
      </div>
    </>
  );
}
