import { useMemo, useState } from "react";
import type { HighlightedNote, StringNumber } from "@bg/shared";
import type { NoteClickEvent } from "@/components/fretboard/Fretboard";
import { Fretboard } from "@/components/fretboard/Fretboard";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { faNum } from "@/lib/format";
import { displayNoteName, isNatural, noteAt } from "@/lib/music";
import { A_MINOR_PENTATONIC_POS1 } from "@/lib/music/shapes";
import styles from "./fretboard.module.css";

type View = "free" | "naturals" | "pentatonic";

const STRINGS: StringNumber[] = [1, 2, 3, 4, 5, 6];

/** Every natural note (no sharp) on frets 0 to 12; the A's use the root color */
const NATURALS: HighlightedNote[] = STRINGS.flatMap((string) =>
  Array.from({ length: 13 }, (_, fret) => ({ string, fret }))
    .filter(({ string: s, fret }) => isNatural(noteAt(s, fret)))
    .map((p) => (noteAt(p.string, p.fret) === "A" ? { ...p, variant: "root" as const } : p)),
);

const VIEWS: { id: View; label: string; caption: string }[] = [
  { id: "free", label: "آزاد", caption: "روی هر خانه بزن تا اسم نت را ببینی و صدایش را بشنوی." },
  {
    id: "naturals",
    label: "نت‌های بدون دیز",
    caption: "همه‌ی نت‌های بدون دیز تا فرت ۱۲. نقطه‌های قرمز `A` هستند. بعد از فرت ۱۲ همه‌چیز تکرار می‌شود.",
  },
  {
    id: "pentatonic",
    label: "پنتاتونیک",
    caption: "`A Minor Pentatonic` پوزیشن ۱. نقطه‌های قرمز ریشه (`A`) هستند؛ عدد هر نقطه شماره‌ی انگشت است.",
  },
];

/** Caption text with `English` spans kept left-to-right */
function Caption({ text }: { text: string }) {
  return (
    <>
      {text.split(/`([^`]+)`/).map((part, i) =>
        i % 2 ? (
          <bdi key={i} dir="ltr">
            {part}
          </bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function FretboardPage() {
  const [view, setView] = useState<View>("free");
  const [last, setLast] = useState<NoteClickEvent | null>(null);
  // Note name only (e.g. G), no octave
  const name = last ? displayNoteName(noteAt(last.string, last.fret)) : null;
  const current = VIEWS.find((v) => v.id === view)!;
  const highlighted = useMemo(
    () => (view === "naturals" ? NATURALS : view === "pentatonic" ? [...A_MINOR_PENTATONIC_POS1] : []),
    [view],
  );

  return (
    <>
      <PageHeader title="نمودار دسته" subtitle="نت‌ها و اسکیل‌ها روی دسته؛ روی هر خانه بزن تا صدایش را بشنوی" />
      <Card>
        <div role="radiogroup" aria-label="نمایش" className={styles.views}>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={v.id === view}
              className={styles.view}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
        <Fretboard
          key={view}
          onNoteClick={setLast}
          highlightedNotes={highlighted}
          showNoteNames={view === "naturals"}
        />
        <p className={styles.caption}>
          <Caption text={current.caption} />
        </p>
        <p className={styles.status} aria-live="polite">
          {last && name ? (
            <>
              سیم {faNum(last.string)}، {last.fret === 0 ? "سیم باز" : `فرت ${faNum(last.fret)}`}: نت{" "}
              <bdi dir="ltr" className={styles.note}>
                {name}
              </bdi>
            </>
          ) : (
            "هنوز نتی انتخاب نشده."
          )}
        </p>
      </Card>
    </>
  );
}
