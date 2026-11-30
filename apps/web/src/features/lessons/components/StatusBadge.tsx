import type { StageStatus } from "@bg/shared";
import { Check, Clock, Lock, PlayCircle } from "lucide-react";
import styles from "../lessons.module.css";

const config = {
  "coming-soon": { label: "به‌زودی", icon: Clock },
  locked: { label: "قفل", icon: Lock },
  "in-progress": { label: "در حال انجام", icon: PlayCircle },
  done: { label: "تمام‌شده", icon: Check },
} satisfies Record<StageStatus, { label: string; icon: typeof Check }>;

/** notStarted: an open stage none of whose lessons has been started yet («شروع نشده», muted) */
export function StatusBadge({ status, notStarted = false }: { status: StageStatus; notStarted?: boolean }) {
  const { label: base, icon: Icon } = config[status];
  const label = notStarted ? "شروع نشده" : base;
  return (
    <span className={`${styles.badge} ${notStarted ? "" : styles[`badge-${status}`]}`}>
      <Icon size={14} aria-hidden />
      {label}
    </span>
  );
}
