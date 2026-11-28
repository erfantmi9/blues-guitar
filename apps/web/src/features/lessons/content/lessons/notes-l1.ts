import type { Lesson } from "@bg/shared";
import { noteFinderHref } from "@/features/practice/tabs";
import { chromaticFromA, notesTable, stringsFretboard } from "../noteBlocks";

const lesson: Lesson = {
  id: "notes-l1",
  stageId: "foundation-notes",
  session: 3,
  title: "الفبای موسیقی و سیم‌های `E`",
  goal: "بتوانی نت‌های فرت ۰ تا ۵ روی سیم ۶ و سیم ۱ را اسم ببری و روی دسته پیدا کنی.",
  duration: { min: 35, max: 40 },

  sections: [
    {
      id: "review-warmup",
      title: "مرور و گرم کردن",
      duration: 5,
      blocks: [
        { type: "paragraph", text: "گیتار را تیون کن. تمرین «سیم ۱: فرت ۱ تا ۴» را یک بار در ۶۰ `BPM` بزن." },
        { type: "link", to: "/practice?exercise=s1-string1-frets-1-4", text: "این تمرین را متحرک ببین" },
      ],
    },

    {
      id: "music-alphabet",
      title: "الفبای موسیقی",
      duration: 6,
      blocks: [
        {
          type: "paragraph",
          text: "نت‌ها با هفت حرف اسم‌گذاری می‌شوند: `A B C D E F G`. بعد از `G` دوباره `A` می‌آید و این چرخه ادامه دارد.",
        },
        {
          type: "paragraph",
          text: "بین بیشتر این حرف‌ها یک نت میانی هست که با علامت `♯` (دیز) نوشته می‌شود. مثلاً `F♯` یعنی یک نیم‌پرده (یک فرت) بالاتر از `F`. روی گیتار هر فرت یک نیم‌پرده است، پس هر فرت بالاتر، نت بعدی را می‌دهد.",
        },
        { type: "pre", text: chromaticFromA(), caption: "(و دوباره `A`)" },
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "دو استثنا وجود دارد. بین `B` و `C` و بین `E` و `F` نت میانی نیست و این دو جفت فقط یک فرت فاصله دارند.",
        },
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "لازم نیست دیزها را حفظ کنی. اول فقط نت‌های بدون دیز را یاد بگیر: `A B C D E F G`.",
        },
      ],
    },

    {
      id: "strings-e",
      title: "سیم ۱ و سیم ۶",
      duration: 8,
      blocks: [
        {
          type: "paragraph",
          text: "سیم ۶ (ضخیم‌ترین) و سیم ۱ (نازک‌ترین) هر دو `E` هستند و فقط دو اکتاو با هم فاصله دارند. برای همین نت‌های فرت ۰ تا ۵ روی هر دو سیم یکی است.",
        },
        notesTable([6, 1]),
        stringsFretboard([6, 1], "سیم ۶ و سیم ۱، فرت ۰ تا ۵"),
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "فرت ۵ سیم ۶ همان `A` است و `A` همان نت سیم ۵ باز است. این الگو روی بقیه‌ی سیم‌ها هم هست؛ جلسه‌ی بعد می‌بینی.",
        },
      ],
    },

    {
      id: "main-practice",
      title: "تمرین اصلی",
      duration: { min: 10, max: 15 },
      blocks: [
        {
          type: "paragraph",
          text: "تمرین ۱ (سیم ۶): از فرت ۰ تا ۵ بالا برو و برگرد. هر نت را هنگام زدن بلند اسم ببر: `E`، `F`، `F♯`، `G`، `G♯`، `A`. تمرین ۲ (سیم ۱): همین را روی سیم ۱ تکرار کن.",
        },
        {
          type: "paragraph",
          text: "در `Tab` متحرک اسم نت فعلی نوشته می‌شود. بار اول نگاه کن، بار دوم نگاه نکن و فقط بگو.",
        },
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "فرت ۵ یک جابه‌جایی است. برای رسیدن به آن، همان انگشت کوچک (۴) را از فرت ۴ یک فرت بالا ببر. اگر سخت بود آهسته‌تر برو؛ جابه‌جایی دست را بعداً جدا تمرین می‌کنیم.",
        },
        {
          type: "callout",
          variant: "warning",
          title: "قانون",
          text: "اول آهسته (۵۰ `BPM`) و بدون خطا. اگر اسم یا فرت اشتباه شد، همان‌جا بایست و درستش کن.",
        },
        { type: "link", to: "/practice?exercise=notes-string-6", text: "این تمرین را متحرک ببین (سیم ۶)" },
        { type: "link", to: "/practice?exercise=notes-string-1", text: "این تمرین را متحرک ببین (سیم ۱)" },
      ],
    },

    {
      id: "note-finder",
      title: "نت‌یاب",
      duration: 6,
      blocks: [
        {
          type: "paragraph",
          text: "به نت‌یاب برو. حالت «اسم ← جا» را باز کن، فقط سیم ۶ و سیم ۱ و «فقط نت‌های بدون دیز» را انتخاب کن و ۱۰ نت را بزن. هدف دقت است، نه سرعت.",
        },
        { type: "link", to: noteFinderHref, text: "نت‌یاب" },
      ],
    },
  ],

  completion: {
    criteria: [
      { id: "say-string6", text: "نت‌های فرت ۰ تا ۵ سیم ۶ (`E F F♯ G G♯ A`) را بدون نگاه کردن می‌گویم." },
      { id: "string1-same", text: "می‌دانم سیم ۱ همان نت‌های سیم ۶ را دارد." },
      { id: "play-string6", text: "تمرین سیم ۶ را یک دور بالا و پایین، با اسم‌بردن و بدون خطا در ۵۰ `BPM` می‌زنم." },
    ],
    minRequired: 2,
    note: "۲ از ۳ کافی است.",
  },

  report: {
    questions: [
      { id: "forgotten", question: "کدام نت‌ها را فراموش کردی؟" },
      { id: "naming", question: "اسم‌بردن همزمان با زدن چطور بود، دستت گم شد؟" },
      { id: "fret5", question: "فرت ۵ با انگشت کوچک چطور بود، درد یا فشار داشتی؟" },
      { id: "finder", question: "دقت نت‌یاب چند بود؟" },
    ],
  },
};

export default lesson;
