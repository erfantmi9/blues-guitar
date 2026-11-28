import type { Lesson } from "@bg/shared";
import { noteFinderHref } from "@/features/practice/tabs";
import { notesTable, stringsFretboard } from "../noteBlocks";

const lesson: Lesson = {
  id: "notes-l2",
  stageId: "foundation-notes",
  session: 4,
  title: "سیم‌های `A` و `D`",
  goal: "نت‌های فرت ۰ تا ۵ روی سیم ۵ (`A`) و سیم ۴ (`D`) را بشناسی و قاعده‌ی «فرت ۵ = سیم باز بعدی» را بدانی.",
  duration: { min: 35, max: 40 },

  sections: [
    {
      id: "review-warmup",
      title: "مرور و گرم کردن",
      duration: 5,
      blocks: [
        {
          type: "paragraph",
          text: "تیون کن. تمرین «سیم ۶: فرت ۰ تا ۵ و برگشت» را یک بار در ۵۰ `BPM` بزن و اسم نت‌ها را بلند بگو.",
        },
        { type: "link", to: "/practice?exercise=notes-string-6", text: "این تمرین را متحرک ببین" },
      ],
    },

    {
      id: "fret5-rule",
      title: "قاعده‌ی فرت ۵",
      duration: 6,
      blocks: [
        {
          type: "paragraph",
          text: "فرت ۵ هر سیم همان نت سیم باز بعدی (سیم نازک‌تر کنارش) است. فرت ۵ سیم ۶ = `A` = سیم ۵ باز. فرت ۵ سیم ۵ = `D` = سیم ۴ باز. فرت ۵ سیم ۴ = `G` = سیم ۳ باز. فرت ۵ سیم ۲ = `E` = سیم ۱ باز.",
        },
        {
          type: "callout",
          variant: "warning",
          title: "استثنا",
          text: "روی سیم ۳، نت سیم ۲ باز (`B`) در فرت ۴ است، نه ۵. دلیلش را جلسه‌ی بعد می‌خوانی.",
        },
        {
          type: "callout",
          variant: "tip",
          title: "کاربرد",
          text: "این قاعده برای چک کردن کوک هم به‌درد می‌خورد. فرت ۵ سیم ضخیم‌تر را بزن و با سیم باز نازک‌ترِ کنارش مقایسه کن؛ باید یک صدا باشند (برای سیم ۳ و ۲، فرت ۴).",
        },
      ],
    },

    {
      id: "strings-a-d",
      title: "سیم ۵ و سیم ۴",
      duration: 8,
      blocks: [
        notesTable([5, 4]),
        stringsFretboard([5, 4], "سیم ۵ و سیم ۴، فرت ۰ تا ۵"),
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "دو استثنای `B`–`C` و `E`–`F` را اینجا ببین. روی سیم ۵ از فرت ۲ (`B`) به فرت ۳ (`C`) فقط یک فرت است و روی سیم ۴ از فرت ۲ (`E`) به فرت ۳ (`F`).",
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
          text: "تمرین ۱ (سیم ۵) و تمرین ۲ (سیم ۴): مثل جلسه‌ی قبل، از فرت ۰ تا ۵ بالا برو و برگرد و هر نت را بلند اسم ببر. اول با نگاه کردن به اسم در `Tab`، بعد بدون نگاه. اول آهسته (۵۰ `BPM`) و بدون خطا.",
        },
        { type: "link", to: "/practice?exercise=notes-string-5", text: "این تمرین را متحرک ببین (سیم ۵)" },
        { type: "link", to: "/practice?exercise=notes-string-4", text: "این تمرین را متحرک ببین (سیم ۴)" },
      ],
    },

    {
      id: "note-finder",
      title: "نت‌یاب",
      duration: 6,
      blocks: [
        {
          type: "paragraph",
          text: "حالت «اسم ← جا» را روی سیم ۵ و ۴ با نت‌های بدون دیز، ۱۰ نت بزن. بعد حالت «جا ← اسم» را برای ۱۰ نت.",
        },
        { type: "link", to: noteFinderHref, text: "نت‌یاب" },
      ],
    },
  ],

  completion: {
    criteria: [
      { id: "say-strings54", text: "نت‌های فرت ۰ تا ۵ سیم ۵ و ۴ را بدون نگاه کردن می‌گویم." },
      { id: "fret5-rule", text: "قاعده‌ی «فرت ۵ = سیم باز بعدی» و استثنای سیم ۳ را می‌گویم." },
      { id: "play-strings54", text: "هر دو تمرین را یک دور بالا و پایین، با اسم‌بردن و بدون خطا در ۵۰ `BPM` می‌زنم." },
    ],
    minRequired: 2,
    note: "۲ از ۳ کافی است.",
  },

  report: {
    questions: [
      { id: "forgotten", question: "کدام نت‌ها را فراموش کردی؟" },
      { id: "fret5-ear", question: "قاعده‌ی فرت ۵ را با گوش امتحان کردی؛ دو سیم هم‌صدا شدند؟" },
      { id: "top-bpm", question: "بالاترین `BPM` بدون خطا چند بود؟" },
      { id: "finder", question: "دقت نت‌یاب چند بود؟" },
    ],
  },
};

export default lesson;
