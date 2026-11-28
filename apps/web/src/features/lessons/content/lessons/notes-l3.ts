import type { Lesson } from "@bg/shared";
import { noteFinderHref } from "@/features/practice/tabs";
import { noteFretboard, notesTable, stringsFretboard } from "../noteBlocks";

const lesson: Lesson = {
  id: "notes-l3",
  stageId: "foundation-notes",
  session: 5,
  title: "سیم‌های `G` و `B`، و یک نت در چند جا",
  goal: "نت‌های فرت ۰ تا ۵ روی سیم ۳ (`G`) و سیم ۲ (`B`) را بشناسی و بدانی هر نت روی دسته چند جا پیدا می‌شود.",
  duration: { min: 35, max: 40 },

  sections: [
    {
      id: "review-warmup",
      title: "مرور و گرم کردن",
      duration: 5,
      blocks: [
        { type: "paragraph", text: "تیون کن. تمرین سیم ۵ و سیم ۴ را یک بار در ۵۰ `BPM` بزن و اسم نت‌ها را بگو." },
        { type: "link", to: "/practice?exercise=notes-string-5", text: "این تمرین را متحرک ببین (سیم ۵)" },
        { type: "link", to: "/practice?exercise=notes-string-4", text: "این تمرین را متحرک ببین (سیم ۴)" },
      ],
    },

    {
      id: "g-string-exception",
      title: "استثنای سیم `G`",
      duration: 5,
      blocks: [
        {
          type: "paragraph",
          text: "نت سیم ۲ باز (`B`) روی سیم ۳ در فرت ۴ است، نه ۵؛ یعنی فرت ۵ سیم ۳ نت `C` است. دلیل: فاصله‌ی `G` تا `B` چهار نیم‌پرده است، ولی فاصله‌ی بقیه‌ی سیم‌های همسایه پنج نیم‌پرده است. فقط همین یک استثنا را باید به خاطر بسپاری.",
        },
      ],
    },

    {
      id: "strings-g-b",
      title: "سیم ۳ و سیم ۲",
      duration: 8,
      blocks: [
        notesTable([3, 2]),
        stringsFretboard([3, 2], "سیم ۳ و سیم ۲، فرت ۰ تا ۵"),
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "اینجا هم `B`–`C` را می‌بینی: روی سیم ۲ از فرت ۰ به ۱ و روی سیم ۳ از فرت ۴ به ۵ فقط یک فرت فاصله است.",
        },
        { type: "link", to: "/practice?exercise=notes-string-3", text: "این تمرین را متحرک ببین (سیم ۳)" },
        { type: "link", to: "/practice?exercise=notes-string-2", text: "این تمرین را متحرک ببین (سیم ۲)" },
      ],
    },

    {
      id: "one-note-many-places",
      title: "یک نت، چند جا",
      duration: { min: 8, max: 10 },
      blocks: [
        {
          type: "paragraph",
          text: "یک نت روی دسته چند جا پیدا می‌شود. مثلاً `A` را بین فرت ۰ تا ۵ در چهار جا داری: سیم ۶ فرت ۵، سیم ۵ باز، سیم ۳ فرت ۲، سیم ۱ فرت ۵. اولی و دومی دقیقاً یک صدا هستند، سومی یک اکتاو بالاتر و چهارمی یک اکتاو بالاتر از آن. `E` هم چهار جا دارد: سیم ۶ باز، سیم ۴ فرت ۲، سیم ۲ فرت ۵ و سیم ۱ باز؛ سومی و چهارمی هم‌صدا هستند.",
        },
        noteFretboard("A", "همه‌ی `A`ها بین فرت ۰ تا ۵"),
        noteFretboard("E", "همه‌ی `E`ها بین فرت ۰ تا ۵"),
        {
          type: "paragraph",
          text: "تمرین «پیدا کردن `A`» و «پیدا کردن `E`» را در `Tab` متحرک بزن و گوش بده.",
        },
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "دو تا از ریشه‌های درس پنتاتونیک (سیم ۶ فرت ۵ و سیم ۱ فرت ۵) همین `A` های بالا هستند.",
        },
        { type: "link", to: "/practice?exercise=notes-find-a", text: "این تمرین را متحرک ببین (پیدا کردن `A`)" },
        { type: "link", to: "/practice?exercise=notes-find-e", text: "این تمرین را متحرک ببین (پیدا کردن `E`)" },
      ],
    },

    {
      id: "note-finder",
      title: "نت‌یاب",
      duration: { min: 9, max: 12 },
      blocks: [
        {
          type: "paragraph",
          text: "حالت «اسم ← جا» را روی همه‌ی سیم‌ها و فقط نت‌های بدون دیز، ۲۰ نت بزن. بعد حالت «جا ← اسم» را برای ۱۰ نت. در آخر یک دور با دیزها امتحان کن. اگر فرصت شد، حالت «با گیتار خودت» را امتحان کن.",
        },
        { type: "link", to: noteFinderHref, text: "نت‌یاب" },
      ],
    },
  ],

  completion: {
    criteria: [
      { id: "naturals-all", text: "نت‌های بدون دیز را روی هر شش سیم تا فرت ۵ بدون نگاه کردن به جدول می‌گویم." },
      { id: "a-four-places", text: "`A` را در چهار جا پیدا می‌کنم." },
      { id: "finder-80", text: "در نت‌یاب (اسم ← جا، همه‌ی سیم‌ها، بدون دیز) ۲۰ نت را با دقت حداقل ۸۰٪ می‌زنم." },
    ],
    minRequired: 2,
    note: "۲ از ۳ کافی است.",
  },

  report: {
    questions: [
      { id: "unsure-strings", question: "کدام سیم‌ها هنوز مطمئن نیستی؟" },
      { id: "finder", question: "دقت نت‌یاب چند بود و کدام نت‌ها غلط شد؟" },
      { id: "rules", question: "قاعده‌ی فرت ۵ و استثناها کمک کرد یا بیشتر حفظ می‌کردی؟" },
      { id: "memorize-understand", question: "هنوز حس می‌کنی نت‌ها را حفظ می‌کنی یا می‌فهمی؟" },
    ],
  },
};

export default lesson;
