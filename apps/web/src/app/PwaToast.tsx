import { RefreshCw, WifiOff, X } from "lucide-react";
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
      <div className={styles.toast} role="status" aria-live="polite">
        <RefreshCw size={18} aria-hidden className={styles.icon} />
        <span className={styles.text}>نسخه‌ی جدید آماده است</span>
        <button type="button" className={styles.action} onClick={applyUpdate} disabled={busy}>
          {busy ? "بعد از توقف تمرین" : "بارگذاری مجدد"}
        </button>
        <button type="button" className={styles.close} onClick={hideUpdateToast} aria-label="بستن">
          <X size={18} aria-hidden />
        </button>
      </div>
    );
  }

  if (offlineReady) {
    return (
      <div className={styles.toast} role="status" aria-live="polite">
        <WifiOff size={18} aria-hidden className={styles.icon} />
        <span className={styles.text}>برنامه آماده‌ی استفاده‌ی آفلاین است</span>
        <button type="button" className={styles.close} onClick={dismissOfflineReady} aria-label="بستن">
          <X size={18} aria-hidden />
        </button>
      </div>
    );
  }

  return null;
}
