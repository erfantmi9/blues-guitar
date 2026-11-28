import { useMemo, useRef, useState, type ReactNode } from "react";
import type { FretPosition, HighlightedNote, NoteName, StringNumber } from "@bg/shared";
import { Check, Eye, RotateCcw, X } from "lucide-react";
import { Fretboard, type NoteClickEvent } from "@/components/fretboard/Fretboard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { stopActiveMetronome } from "@/lib/audio/metronome";
import { playPluck } from "@/lib/audio/pluck";
import { faNum } from "@/lib/format";
import { displayNoteName, frequencyAt, noteAt } from "@/lib/music";
import {
  ALL_STRINGS,
  FINDER_MAX_FRET,
  ROUND_LENGTHS,
  accuracy,
  answerOptions,
  isCorrectName,
  isCorrectPosition,
  missedNotes,
  nextQuestion,
  positionsOf,
  questionNote,
  type FinderMode,
  type Question,
  type QuestionResult,
} from "./logic";
import { useNoteFinderSettings } from "./settings";
import styles from "./noteFinder.module.css";

const MODE_INFO: Record<FinderMode, { title: string; hint: string }> = {
  "name-to-place": { title: "اسم ← جا", hint: "اسم نت را می‌بینی؛ روی دسته جایش را بزن." },
  "place-to-name": { title: "جا ← اسم", hint: "یک نقطه روی دسته روشن می‌شود؛ اسمش را انتخاب کن." },
  guitar: { title: "با گیتار خودت", hint: "اسم نت را می‌بینی؛ روی گیتار خودت پیدایش کن." },
};

const Name = ({ note }: { note: NoteName }) => <bdi dir="ltr">{displayNoteName(note)}</bdi>;

type Round = {
  question: Question;
  /** Answered so far (including the current one once it is settled) */
  results: QuestionResult[];
  /** The current question already has a mistake or a "show me": it will count as wrong */
  spoiled: boolean;
  /** "show me" pressed: correct places are visible */
  revealed: boolean;
  /** Last correct place (green dot, stays until the next tap) */
  lastCorrect: FretPosition | null;
  feedback: { tone: "ok" | "wrong" | "info"; text: ReactNode } | null;
};

/**
 * Note finder: three modes on frets 0 to 5, no timer. Settings and best accuracy per mode are stored
 * (practice:notes). Sound only via playPluck after an answer; any running engine is stopped first.
 */
export function NoteFinder() {
  const { settings, setMode, toggleString, setNaturalOnly, setRoundLength, recordRound } = useNoteFinderSettings();
  const { mode, strings, naturalOnly, roundLength } = settings;
  const [round, setRound] = useState<Round | null>(null);
  const [finished, setFinished] = useState<{ mode: FinderMode; results: QuestionResult[]; best: number | undefined } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const setup = useMemo(() => ({ mode, strings, naturalOnly }), [mode, strings, naturalOnly]);

  const sound = (p: FretPosition) => {
    stopActiveMetronome();
    playPluck(frequencyAt(p.string, p.fret));
  };

  const start = () => {
    stopActiveMetronome();
    const q = nextQuestion(setup, undefined, Math.random);
    if (!q) return;
    setFinished(null);
    setRound({ question: q, results: [], spoiled: false, revealed: false, lastCorrect: null, feedback: null });
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  /** Settle the current question and move on (or finish the round) */
  const settle = (r: Round, correct: boolean, extra: Partial<Round> = {}) => {
    const results = [...r.results, { note: questionNote(r.question), correct: correct && !r.spoiled }];
    if (results.length >= roundLength) {
      const { percent } = accuracy(results);
      const before = settings.best[mode];
      recordRound(mode, percent);
      setFinished({ mode, results, best: Math.max(before ?? 0, percent) });
      setRound(null);
      return;
    }
    const q = nextQuestion(setup, r.question, Math.random)!;
    setRound({ ...r, ...extra, question: q, results, spoiled: false, revealed: false });
  };

  // ----- name-to-place -----
  const onTap = (e: NoteClickEvent) => {
    if (!round || mode !== "name-to-place") return;
    const p = { string: e.string, fret: e.fret };
    if (!strings.includes(e.string)) {
      setRound({ ...round, feedback: { tone: "info", text: `سیم ${faNum(e.string)} در این دور نیست.` } });
      return;
    }
    if (isCorrectPosition(round.question, p)) {
      sound(p);
      settle(round, true, { lastCorrect: p, feedback: { tone: "ok", text: <>درست! <Name note={e.note} /></> } });
    } else {
      setRound({
        ...round,
        spoiled: true,
        lastCorrect: null,
        feedback: { tone: "wrong", text: <>این <Name note={noteAt(e.string, e.fret)} /> بود.</> },
      });
    }
  };

  // ----- place-to-name -----
  const onPickName = (name: NoteName) => {
    if (!round || round.question.kind !== "place") return;
    const pos = round.question.position;
    sound(pos);
    if (isCorrectName(round.question, name)) {
      settle(round, true, { feedback: { tone: "ok", text: <>درست! <Name note={name} /></> } });
    } else {
      setRound({ ...round, spoiled: true, feedback: { tone: "wrong", text: <>نه، این <Name note={name} /> نیست.</> } });
    }
  };

  // ----- guitar (self-check) -----
  const onSelfCheck = (found: boolean) => {
    if (!round) return;
    settle(round, found, {
      feedback: found ? { tone: "ok", text: "آفرین." } : { tone: "info", text: <>جاهای <Name note={questionNote(round.question)} /> را دوباره ببین.</> },
    });
  };

  const showMe = () => {
    if (!round) return;
    // name-to-place: counts as wrong; guitar: the learner still says "found / not" themselves
    setRound({ ...round, revealed: true, spoiled: mode === "name-to-place" ? true : round.spoiled, feedback: null });
  };

  const highlighted: HighlightedNote[] = useMemo(() => {
    if (!round) return [];
    const q = round.question;
    if (q.kind === "place") return [{ ...q.position, label: "?", variant: "active" }];
    const out: HighlightedNote[] = [];
    if (round.revealed) for (const p of positionsOf(q.note, strings)) out.push({ ...p, variant: "root" });
    if (round.lastCorrect && !out.some((p) => p.string === round.lastCorrect!.string && p.fret === round.lastCorrect!.fret)) {
      out.push({ ...round.lastCorrect, color: "var(--success)" });
    }
    return out;
  }, [round, strings]);

  // ---------- Views ----------

  if (finished) {
    const acc = accuracy(finished.results);
    const missed = missedNotes(finished.results);
    return (
      <Card className={styles.card}>
        <h3 className={styles.title}>پایان دور: {MODE_INFO[finished.mode].title}</h3>
        <p className={styles.score} aria-live="polite">
          دقت: {faNum(acc.correct)} از {faNum(acc.total)} ({faNum(acc.percent)}٪)
        </p>
        {finished.best !== undefined && <p className={styles.muted}>بهترین دقت این حالت: {faNum(finished.best)}٪</p>}
        {missed.length > 0 ? (
          <p>
            نت‌هایی که غلط شد:{" "}
            <span className={styles.missed}>
              {missed.map((n) => (
                <Name key={n} note={n} />
              ))}
            </span>
          </p>
        ) : (
          <p>همه درست بود.</p>
        )}
        <div className={styles.actions}>
          <Button variant="primary" onClick={start}>
            <RotateCcw size={18} aria-hidden />
            دور جدید
          </Button>
          <Button variant="secondary" onClick={() => setFinished(null)}>
            تنظیمات
          </Button>
        </div>
      </Card>
    );
  }

  if (round) {
    const q = round.question;
    const n = round.results.length + 1;
    return (
      <Card className={styles.card}>
        <div className={styles.roundHead}>
          <h3 ref={headingRef} tabIndex={-1} className={styles.title}>
            {MODE_INFO[mode].title} · سؤال {faNum(n)} از {faNum(roundLength)}
          </h3>
          <Button variant="ghost" onClick={() => setRound(null)}>
            پایان دور
          </Button>
        </div>
        <p className={styles.muted}>{MODE_INFO[mode].hint}</p>

        {q.kind === "name" && (
          <p className={styles.bigName} aria-live="polite">
            <Name note={q.note} />
          </p>
        )}

        {mode === "name-to-place" && (
          <Fretboard
            quiz
            sound={false}
            fretCount={FINDER_MAX_FRET}
            highlightedNotes={highlighted}
            onNoteClick={onTap}
            ariaLabel="دسته‌ی گیتار، فرت ۰ تا ۵: جای نت را بزن"
          />
        )}
        {mode === "place-to-name" && (
          <>
            <Fretboard quiz readOnly sound={false} fretCount={FINDER_MAX_FRET} highlightedNotes={highlighted} ariaLabel="دسته‌ی گیتار، فرت ۰ تا ۵" />
            {q.kind === "place" && (
              <p className={styles.muted}>
                سیم {faNum(q.position.string)}، فرت {faNum(q.position.fret)}: اسم این نت چیست؟
              </p>
            )}
            <div className={styles.names} role="group" aria-label="اسم نت">
              {answerOptions(naturalOnly).map((name) => (
                <button key={name} type="button" className={styles.nameBtn} onClick={() => onPickName(name)}>
                  <Name note={name} />
                </button>
              ))}
            </div>
          </>
        )}
        {mode === "guitar" && round.revealed && (
          <Fretboard readOnly showNoteNames sound fretCount={FINDER_MAX_FRET} highlightedNotes={highlighted} ariaLabel="جاهای این نت روی دسته" />
        )}

        <p className={styles.feedback} data-tone={round.feedback?.tone} aria-live="polite" role="status">
          {round.feedback?.text}
        </p>

        <div className={styles.actions}>
          {mode !== "place-to-name" && !round.revealed && (
            <Button variant="secondary" onClick={showMe}>
              <Eye size={18} aria-hidden />
              نشانم بده
            </Button>
          )}
          {mode === "name-to-place" && round.revealed && (
            <Button variant="secondary" onClick={() => settle(round, false, { lastCorrect: null, feedback: null })}>
              سؤال بعدی
            </Button>
          )}
          {mode === "guitar" && (
            <>
              <Button variant="primary" onClick={() => onSelfCheck(true)}>
                <Check size={18} aria-hidden />
                پیدا کردم
              </Button>
              <Button variant="secondary" onClick={() => onSelfCheck(false)}>
                <X size={18} aria-hidden />
                نشد
              </Button>
            </>
          )}
        </div>
      </Card>
    );
  }

  // Setup
  return (
    <Card className={styles.card}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>حالت</legend>
        <div className={styles.modes}>
          {(Object.keys(MODE_INFO) as FinderMode[]).map((m) => (
            <label key={m} className={styles.mode} data-checked={m === mode || undefined}>
              <input type="radio" name="finder-mode" checked={m === mode} onChange={() => setMode(m)} />
              <span className={styles.modeTitle}>{MODE_INFO[m].title}</span>
              <span className={styles.muted}>{MODE_INFO[m].hint}</span>
              {settings.best[m] !== undefined && <span className={styles.muted}>بهترین: {faNum(settings.best[m]!)}٪</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>سیم‌ها</legend>
        <div className={styles.chips}>
          {ALL_STRINGS.map((s: StringNumber) => (
            <label key={s} className={styles.chip} data-checked={strings.includes(s) || undefined}>
              <input type="checkbox" checked={strings.includes(s)} onChange={() => toggleString(s)} />
              سیم {faNum(s)}
            </label>
          ))}
        </div>
      </fieldset>

      <label className={styles.toggle}>
        <input type="checkbox" checked={naturalOnly} onChange={(e) => setNaturalOnly(e.target.checked)} />
        فقط نت‌های بدون دیز
      </label>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>تعداد سؤال هر دور</legend>
        <div className={styles.chips}>
          {ROUND_LENGTHS.map((n) => (
            <label key={n} className={styles.chip} data-checked={n === roundLength || undefined}>
              <input type="radio" name="finder-length" checked={n === roundLength} onChange={() => setRoundLength(n)} />
              {faNum(n)}
            </label>
          ))}
        </div>
      </fieldset>

      <Button variant="primary" block onClick={start}>
        شروع
      </Button>
      <p className={styles.muted}>فرت ۰ تا ۵، بدون زمان‌سنج. دقت مهم است، نه سرعت.</p>
    </Card>
  );
}

