import { useId, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InstallApp } from "@/app/InstallApp";
import { applyUpdate, checkForUpdate, usePwa, type UpdateCheck } from "@/app/pwa";
import { useIsBusy } from "@/lib/activity";
import { formatDateTime } from "@/lib/format";
import styles from "./settings.module.css";

const CHECK_TEXT: Record<UpdateCheck, string> = {
  found: "نسخه‌ی جدید پیدا شد؛ وقتی آماده شد، پیامش پایین صفحه می‌آید.",
  none: "نسخه‌ی جدیدی نیست؛ همین آخرین نسخه است.",
  unavailable: "بررسی نسخه فقط در نسخه‌ی منتشرشده‌ی سایت کار می‌کند.",
  error: "بررسی نشد؛ شاید اینترنت قطع است.",
};

/** Install, app version (from the build) and a manual update check */
export function AppSection() {
  const titleId = useId();
  const { needRefresh } = usePwa();
  const busy = useIsBusy();
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<UpdateCheck | null>(null);

  const check = async () => {
    setChecking(true);
    setResult(await checkForUpdate());
    setChecking(false);
  };

  return (
    <Card className={styles.section} id="app" aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.sectionTitle}>
        برنامه
      </h2>
      <InstallApp />
      <p className={styles.muted}>
        نسخه‌ی برنامه: <bdi dir="ltr">{__APP_VERSION__}</bdi> · ساخته‌شده در {formatDateTime(__APP_BUILD_TIME__)}
      </p>
      <div className={styles.buttons}>
        {needRefresh ? (
          <Button variant="primary" onClick={applyUpdate} disabled={busy}>
            <RefreshCw size={18} aria-hidden />
            {busy ? "بعد از توقف تمرین" : "بارگذاری نسخه‌ی جدید"}
          </Button>
        ) : (
          <Button onClick={() => void check()} disabled={checking}>
            <RefreshCw size={18} aria-hidden />
            بررسی نسخه‌ی جدید
          </Button>
        )}
      </div>
      {result && !needRefresh && (
        <p className={styles.muted} role="status">
          {CHECK_TEXT[result]}
        </p>
      )}
    </Card>
  );
}
