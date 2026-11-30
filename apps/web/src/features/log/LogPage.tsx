import { Link } from "react-router";
import { ChevronLeft, NotebookPen, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { lessonsInRecommendedOrder, nextRecommendedLesson } from "@/features/dashboard/home";
import { lessons, recommendedOrder } from "@/features/lessons/content";
import { ReportHistory } from "@/features/lessons/components/ReportHistory";
import { RichText } from "@/features/lessons/components/RichText";
import { getLessonProgress, isLessonDone } from "@/features/lessons/progress";
import { faNum } from "@/lib/format";
import { useStorageRevision } from "@/lib/storage";
import styles from "./log.module.css";

/**
 * Every report written after a lesson, in one place (newest lessons first),
 * read from the lesson progress keys. Nothing new is stored here.
 */
export function LogPage() {
  useStorageRevision(); // re-render when progress changes
  const ordered = lessonsInRecommendedOrder(recommendedOrder, lessons);
  const withReports = ordered
    .map((lesson) => ({ lesson, reports: getLessonProgress(lesson.id).reports }))
    .filter((x) => x.reports.length > 0)
    .reverse();
  const reportCount = withReports.reduce((n, x) => n + x.reports.length, 0);
  const doneCount = ordered.filter((l) => isLessonDone(l.id)).length;
  const next = nextRecommendedLesson(recommendedOrder, lessons, isLessonDone);

  return (
    <>
      <PageHeader title="گزارش‌ها" subtitle="گزارش‌هایی که بعد از هر جلسه نوشتی، همه یک‌جا" />

      <dl className={styles.stats}>
        <div className={styles.stat}>
          <dt>درس تمام‌شده</dt>
          <dd>
            {faNum(doneCount)} <span className={styles.statOf}>از {faNum(ordered.length)}</span>
          </dd>
        </div>
        <div className={styles.stat}>
          <dt>گزارش ثبت‌شده</dt>
          <dd>{faNum(reportCount)}</dd>
        </div>
      </dl>

      {withReports.length === 0 ? (
        <Card className={styles.empty}>
          <NotebookPen size={28} aria-hidden className={styles.emptyIcon} />
          <p className={styles.emptyTitle}>هنوز گزارشی ننوشته‌ای.</p>
          <p className={styles.emptyText}>
            آخر هر جلسه چند سؤال کوتاه هست: چه چیزی سخت بود، بالاترین سرعت تمیز چند بود، کجا درد گرفت. جوابشان را
            ثبت کن تا اینجا ببینی چطور پیش رفته‌ای، یا برای استادت کپی کن.
          </p>
          {next && (
            <Link to={`/lesson/${next.id}`} className={styles.emptyLink}>
              <span>
                جلسه‌ی {faNum(next.session)}: <RichText text={next.title} />
              </span>
              <ChevronLeft size={18} aria-hidden />
            </Link>
          )}
        </Card>
      ) : (
        <div className={styles.list}>
          {withReports.map(({ lesson, reports }) => (
            <ReportHistory
              key={lesson.id}
              lesson={lesson}
              reports={reports}
              title={
                <Link to={`/lesson/${lesson.id}`} className={styles.lessonTitle}>
                  جلسه‌ی {faNum(lesson.session)}: <RichText text={lesson.title} />
                </Link>
              }
            />
          ))}
        </div>
      )}

      <Card className={styles.reminder}>
        <ShieldCheck size={18} aria-hidden />
        <span>
          پیشرفت و گزارش‌ها فقط در همین مرورگر ذخیره می‌شوند؛ گاهی پشتیبان بگیر. <Link to="/settings#backup">پشتیبان‌گیری</Link>
        </span>
      </Card>
    </>
  );
}
