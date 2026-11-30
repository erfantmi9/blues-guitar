import type { ReactNode } from "react";
import styles from "../lessons.module.css";

/**
 * Renders text with `...` spans shown left-to-right (bdi),
 * so English words like `Gain` or `E` don't break the RTL layout.
 * A parenthesis that holds only such a span, like "(`A7 D7 E7`)", is kept on one line
 * (it would otherwise break inside, leaving a lone "(" or ")" on a phone).
 * `resolve` may replace a span with something else (e.g. an exercise id with its title).
 */
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
/** Persian text shows Persian digits (like faNum); digits inside `...` spans stay as written */
const persianDigits = (s: string) => s.replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]!);

export function RichText({ text, resolve }: { text: string; resolve?: (token: string) => ReactNode | undefined }) {
  const parts = text.split(/`([^`]+)`/);
  const plain = [...parts];
  const wrapped = new Set<number>();
  for (let i = 1; i < parts.length; i += 2) {
    if (plain[i - 1]!.endsWith("(") && plain[i + 1]!.startsWith(")")) {
      plain[i - 1] = plain[i - 1]!.slice(0, -1);
      plain[i + 1] = plain[i + 1]!.slice(1);
      wrapped.add(i);
    }
  }
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return persianDigits(plain[i]!);
        const resolved = resolve?.(part);
        if (resolved !== undefined) return <span key={i}>{resolved}</span>;
        const bdi = (
          <bdi key={i} dir="ltr" className={styles.latin}>
            {part}
          </bdi>
        );
        return wrapped.has(i) ? (
          <span key={i} className={styles.nowrap}>
            ({bdi})
          </span>
        ) : (
          bdi
        );
      })}
    </>
  );
}
