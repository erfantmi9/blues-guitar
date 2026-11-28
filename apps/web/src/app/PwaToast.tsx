import type { ReactNode } from "react";
import { Hourglass, RefreshCw, WifiOff, X } from "lucide-react";
import { useIsBusy } from "@/lib/activity";
import { applyUpdate, dismissOfflineReady, hideUpdateToast, usePwa } from "./pwa";
import styles from "./PwaToast.module.css";

/**
 * Small toasts above the phone's bottom bar: "new version ready" (reload disabled while practising)
 * and a one-time "ready for offline use". Never reloads on its own.
 */
export function PwaToast() {
  const { needRefresh, updateToastHidden, offlineReady } = usePwa();
  const busy = useIsBusy();

  if (needRefresh && !updateToastHidden) {
    return (
      <Toast
        icon={<RefreshCw size={20} strokeWidth={2.2} aria-hidden className={styles.spin} />}
        title="نسخه‌ی جدید آماده است"
        text={busy ? "تمرینت قطع نمی‌شود؛ بعد از توقف، به‌روز کن." : "با یک بارگذاری، تازه‌ترین نسخه را داری. پیشرفتت سر جایش می‌ماند."}
        onClose={hideUpdateToast}
      >
        <button type="button" className={styles.action} onClick={applyUpdate} disabled={busy}>
          {busy ? <Hourglass size={16} aria-hidden /> : <RefreshCw size={16} aria-hidden />}
          {busy ? "بعد از توقف تمرین" : "بارگذاری مجدد"}
        </button>
      </Toast>
    );
  }

  if (offlineReady) {
    return (
      <Toast
        tone="calm"
        icon={<WifiOff size={20} strokeWidth={2.2} aria-hidden />}
        title="برنامه آماده‌ی استفاده‌ی آفلاین است"
        text="درس‌ها، تمرین‌ها و صداها بدون اینترنت هم کار می‌کنند."
        onClose={dismissOfflineReady}
      />
    );
  }

  return null;
}

function Toast({
  icon,
  title,
  text,
  tone = "accent",
  onClose,
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  tone?: "accent" | "calm";
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <div className={`${styles.toast} ${tone === "calm" ? styles.calm : ""}`} role="status" aria-live="polite">
      <span className={styles.badge}>{icon}</span>
      <div className={styles.body}>
        <p className={styles.title}>{title}</p>
        <p className={styles.text}>{text}</p>
      </div>
      <button type="button" className={styles.close} onClick={onClose} aria-label="بستن">
        <X size={16} aria-hidden />
      </button>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
