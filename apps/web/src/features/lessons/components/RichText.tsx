import styles from "../lessons.module.css";

/**
 * Renders text with `...` spans shown left-to-right (bdi),
 * so English words like `Gain` or `E` don't break the RTL layout.
 * A parenthesis that holds only such a span, like "(`A7 D7 E7`)", is kept on one line
 * (it would otherwise break inside, leaving a lone "(" or ")" on a phone).
 */
export function RichText({ text }: { text: string }) {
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
        if (i % 2 === 0) return plain[i];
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
