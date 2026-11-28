import type { Lesson } from "@bg/shared";
import { rhythmHref } from "@/features/practice/tabs";

const lesson: Lesson = {
  id: "timing-l1",
  stageId: "foundation-timing",
  session: 7,
  title: "ارزش نت‌ها و شمارش",
  goal: "ارزش نت‌های گرد، سفید، سیاه و چنگ و سکوت را بشناسی و ریتم‌های ساده را بشماری و بزنی.",
  duration: { min: 30, max: 35 },

  sections: [
    {
      id: "review-warmup",
      title: "مرور و گرم کردن",
      duration: 5,
      blocks: [
        {
          type: "paragraph",
          text: "تیون کن. `Metronome` را روی ۶۰ `BPM` بگذار و یک دقیقه فقط با پا ضرب بگیر و بلند بشمار: `1 2 3 4`.",
        },
        { type: "link", to: "/practice", text: "مترونوم" },
      ],
    },

    {
      id: "note-values",
      title: "ارزش نت‌ها",
      duration: 8,
      blocks: [
        {
          type: "paragraph",
          text: "ریتم یعنی هر صدا چقدر طول بکشد. طول را با ضرب اندازه می‌گیریم. در `4/4` هر میزان چهار ضرب دارد.",
        },
        {
          type: "table",
          columns: ["نام", "نام انگلیسی", "طول", "شمارش"],
          rows: [
            ["گرد", "`Whole note`", "۴ ضرب", "`1` (و ۲ و ۳ و ۴ را نگه دار)"],
            ["سفید", "`Half note`", "۲ ضرب", "`1` (و ۲ را نگه دار)"],
            ["سیاه", "`Quarter note`", "۱ ضرب", "`1`"],
            ["چنگ", "`Eighth note`", "نیم‌ضرب", "`1 &`"],
            ["دولاچنگ", "`Sixteenth note`", "یک‌چهارم ضرب", "`1 e & a`"],
          ],
        },
        { type: "callout", variant: "tip", title: "نکته", text: "دولاچنگ را جلسه‌ی بعد تمرین می‌کنیم. این جلسه تا چنگ." },
        {
          type: "paragraph",
          text: "روی هر ضرب عدد می‌گویی و روی نیم‌ضرب‌ها «و» (`&`). سکوت (`Rest`) هم شمرده می‌شود: شمارش ادامه دارد ولی چیزی نمی‌زنی.",
        },
        { type: "rhythm", patternId: "rhythm-quarter" },
        { type: "rhythm", patternId: "rhythm-eighth" },
      ],
    },

    {
      id: "count-hands-feet",
      title: "شمردن با دست و پا",
      duration: 7,
      blocks: [
        {
          type: "paragraph",
          text: "پا همیشه روی ضرب‌هاست (`1 2 3 4`) و هرگز نمی‌ایستد. با دست روی نت‌ها بزن (دست‌زدن یا زدن روی زانو). مراحل: (۱) الگوی «سیاه» را بشمار و بزن. (۲) «سفید و گرد». (۳) «چنگ». بلند بشمار؛ شمردن در ذهن بعداً می‌آید.",
        },
        { type: "link", to: rhythmHref("rhythm-quarter"), text: "الگوی «سیاه» در پخش‌کننده‌ی ریتم" },
        { type: "link", to: rhythmHref("rhythm-half-whole"), text: "الگوی «سفید و گرد» در پخش‌کننده‌ی ریتم" },
        { type: "link", to: rhythmHref("rhythm-eighth"), text: "الگوی «چنگ» در پخش‌کننده‌ی ریتم" },
      ],
    },

    {
      id: "on-guitar",
      title: "تمرین روی گیتار",
      duration: { min: 10, max: 15 },
      blocks: [
        {
          type: "paragraph",
          text: "همان الگوها را روی گیتار بزن: سیم ۵ باز (`A`)، پیک پایین‌رو روی ضرب‌ها و رفت‌وبرگشت روی چنگ‌ها (پایین‌رو روی عدد، بالا‌رو روی `&`). ترتیب: سیاه، سفید و گرد، چنگ، ترکیب سیاه و چنگ، سکوت. هر الگو دو بار پشت‌سرهم در ۶۰ `BPM`. اگر گم شدی، پایت را نگه دار و دوباره از ۱ شروع کن.",
        },
        { type: "callout", variant: "tip", title: "نکته", text: "در سکوت، دست راست حرکتش را ادامه می‌دهد ولی به سیم نمی‌خورد." },
        { type: "link", to: rhythmHref("rhythm-mixed"), text: "الگوی «ترکیب سیاه و چنگ» در پخش‌کننده‌ی ریتم" },
        { type: "link", to: rhythmHref("rhythm-rests"), text: "الگوی «سکوت» در پخش‌کننده‌ی ریتم" },
      ],
    },
  ],

  completion: {
    criteria: [
      { id: "values", text: "نام و طول سیاه، سفید، گرد و چنگ را می‌گویم." },
      { id: "count-mixed", text: "الگوی «ترکیب سیاه و چنگ» را ۲ میزان بدون توقف بلند می‌شمارم و با پا ضرب می‌گیرم." },
      { id: "rests-guitar", text: "الگوی سکوت را ۲ میزان روی گیتار می‌زنم و ضرب سکوت را گم نمی‌کنم." },
    ],
    minRequired: 2,
    note: "۲ از ۳ کافی است.",
  },

  report: {
    questions: [
      { id: "foot", question: "پایت روی ضرب ماند یا گم شد؟" },
      { id: "hardest", question: "کدام الگو سخت‌تر بود؟" },
      { id: "rests", question: "سکوت‌ها را گم کردی؟" },
      { id: "top-bpm", question: "بالاترین `BPM` راحت چند بود؟" },
    ],
  },
};

export default lesson;
