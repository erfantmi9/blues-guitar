import { useCallback } from "react";
import { Download, Share, X } from "lucide-react";
import { defineKey, useStoredValue } from "@/lib/storage";
import { promptInstall, usePwa } from "./pwa";
import styles from "./InstallApp.module.css";

type InstallPrefs = { iosHintDismissed: boolean };

/** UI preference only (not learning progress, so not in the backup) */
const key = defineKey<InstallPrefs>("pwa:install", { version: 1, fallback: { iosHintDismissed: false } });

/**
 * «نصب برنامه»: Chromium's own install dialog (from beforeinstallprompt), or on iPhone/iPad Safari a
 * short "Share → Add to Home Screen" hint. Hidden when already installed. Never opens anything by itself.
 */
export function InstallApp({ compact = false }: { compact?: boolean }) {
  const { canInstall, standalone, iosSafari } = usePwa();
  const [prefs, setPrefs] = useStoredValue(key);
  const dismiss = useCallback(() => setPrefs((p) => ({ ...p, iosHintDismissed: true })), [setPrefs]);

  if (standalone) return null;

  if (canInstall) {
    return (
      <button type="button" className={compact ? styles.compactBtn : styles.button} onClick={() => void promptInstall()}>
        <Download size={compact ? 20 : 18} aria-hidden />
        نصب برنامه
      </button>
    );
  }

  if (iosSafari && !prefs.iosHintDismissed) {
    return (
      <div className={styles.hint} role="note">
        <Share size={18} aria-hidden className={styles.hintIcon} />
        <p className={styles.hintText}>
          برای نصب: در Safari دکمه‌ی <bdi dir="ltr">Share</bdi> را بزن و بعد{" "}
          <bdi dir="ltr">Add to Home Screen</bdi> را انتخاب کن.
        </p>
        <button type="button" className={styles.close} onClick={dismiss} aria-label="بستن راهنمای نصب">
          <X size={18} aria-hidden />
        </button>
      </div>
    );
  }

  return null;
}
