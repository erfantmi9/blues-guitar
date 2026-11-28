import { useEffect, type ReactElement } from "react";
import { useLocation } from "react-router";
import { BrandName, Logo } from "@/components/brand/Logo";
import { site } from "@/config/site";
import { RichText } from "@/features/lessons/components/RichText";
import { stages } from "@/features/lessons/content";
import { readiness } from "@/features/lessons/structure";
import { faNum } from "@/lib/format";
import styles from "./about.module.css";

/** /about. Text is entered exactly as given; the feedback section appears only when site.feedbackEmail is set. */
export function AboutPage() {
  const { hash } = useLocation();
  // /about#privacy from the footer
  useEffect(() => {
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" }));
  }, [hash]);

  return (
    <article className={styles.page}>
      <header className={styles.header}>
        <Logo size={48} />
        <div>
          <h1 className={styles.title}>
            درباره‌ی <BrandName />
          </h1>
          <p className={styles.pronounce}>تلفظ: گلوفرت</p>
        </div>
      </header>

      <p className={styles.lead}>
        <BrandName /> یک مسیر آموزشی رایگان برای شروع گیتار الکتریک و سبک بلوز است، برای کسی که از صفر شروع می‌کند.
      </p>

      <Section id="ready" title="چه چیزی آماده است">
        {readyText()}
      </Section>

      <Section id="honest" title="یک نکته‌ی صادقانه">
        محتوای درس‌ها با کمک هوش مصنوعی نوشته شده و هنوز یک مربی حرفه‌ی گیتار آن را بازبینی نکرده است. اگر جایی اشتباه دیدی، خبر بده. این سایت جایگزین معلم واقعی نیست، مخصوصاً برای حالت دست و مچ.
      </Section>

      <Section id="health" title="سلامت">
        ته انگشت‌ها اولش درد می‌گیرد و این طبیعی است. درد مچ، آرنج یا شانه نشانه‌ی خطاست: استراحت کن و فشار را کم کن. صدای آمپ را در حدی نگه دار که به گوشت فشار نیاید.
      </Section>

      <Section id="privacy" title="حریم خصوصی">
        پیشرفت تو فقط در مرورگر خودت ذخیره می‌شود. این سایت حساب کاربری ندارد، آمار بازدید جمع نمی‌کند و چیزی به سرور نمی‌فرستد. با پاک کردن داده‌های مرورگر، پیشرفت از بین می‌رود؛ از بخش پشتیبان‌گیری در تنظیمات می‌توانی نسخه‌ی پشتیبان بگیری.
      </Section>

      <Section id="sounds" title="صداها">
        همه‌ی صداها (`Metronome`، سازهای `Backing Track` و صدای نت‌ها) در خود مرورگر ساخته می‌شوند، نه از روی ضبط یا آهنگ دیگران.
      </Section>

      <Section id="install" title="نصب و استفاده‌ی آفلاین">
        <>
          <BrandName /> را می‌شود مثل یک برنامه روی گوشی نصب کرد. بعد از اولین بار باز کردن، درس‌ها، تمرین‌ها و صداها بدون اینترنت هم کار می‌کنند.
        </>
      </Section>

      {site.feedbackEmail && (
        <section id="feedback" className={styles.section} aria-labelledby="about-feedback">
          <h2 id="about-feedback" className={styles.sectionTitle}>
            بازخورد
          </h2>
          <p>
            <a href={`mailto:${site.feedbackEmail}`} dir="ltr">
              {site.feedbackEmail}
            </a>
          </p>
        </section>
      )}

      <p className={styles.closing}>
        <RichText text="اسم هنرمندان (مثل `BB King` و `Beth Hart`) فقط برای الهام آمده است و این سایت با هیچ‌کدام ارتباطی ندارد." />
      </p>
    </article>
  );
}

/** Built from the lesson data, so it stays true when lessons are added */
function readyText(): string {
  const r = readiness(stages);
  return (
    `فعلاً ${faNum(r.lessonCount)} درس در ${faNum(r.readyStages.length)} مرحله آماده است: ` +
    `${r.readyStages.map((s) => s.title).join("، ")}. ` +
    `${faNum(r.comingSoon)} مرحله‌ی دیگر در سه مسیر «پایه»، «سولو» و «آکورد و ریتم» به‌زودی می‌آیند.`
  );
}

/** children: a string (rendered with RichText, `...` = LTR) or ready-made elements (e.g. with <BrandName />) */
function Section({ id, title, children }: { id: string; title: string; children: string | ReactElement }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`about-${id}`}>
      <h2 id={`about-${id}`} className={styles.sectionTitle}>
        {title}
      </h2>
      <p>{typeof children === "string" ? <RichText text={children} /> : children}</p>
    </section>
  );
}
