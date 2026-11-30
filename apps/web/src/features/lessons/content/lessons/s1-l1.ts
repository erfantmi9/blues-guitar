import type { Lesson } from "@bg/shared";

const lesson: Lesson = {
  id: "s1-l1",
  stageId: "stage-1",
  session: 1,
  title: "آشنایی با گیتار و آمپ",
  goal: "بتوانی گیتار را تیون کنی، پیک را درست بگیری، و روی صدای تمیز نت‌های تک بزنی بدون جیرجیر یا خفگی.",
  duration: { min: 30, max: 40 },

  sections: [
    {
      id: "string-names",
      title: "اسم سیم‌ها",
      duration: 5,
      blocks: [
        {
          type: "table",
          caption: "از نازک‌ترین سیم به ضخیم‌ترین",
          columns: ["سیم", "نت"],
          rows: [
            ["سیم ۱", "`E`"],
            ["سیم ۲", "`B`"],
            ["سیم ۳", "`G`"],
            ["سیم ۴", "`D`"],
            ["سیم ۵", "`A`"],
            ["سیم ۶", "`E`"],
          ],
        },
        {
          type: "fretboard",
          frets: 5,
          showNoteNames: true,
          highlightedNotes: [
            { string: 1, fret: 0 },
            { string: 2, fret: 0 },
            { string: 3, fret: 0 },
            { string: 4, fret: 0 },
            { string: 5, fret: 0 },
            { string: 6, fret: 0 },
          ],
          caption: "نت‌های باز شش سیم روی دسته. سیم ۱ پایین است. روی هر نقطه بزن تا صدایش را بشنوی.",
        },
        {
          type: "callout",
          variant: "tip",
          title: "جمله‌ی کمکی حفظی (از ضخیم به نازک)",
          text: "`Eddie Ate Dynamite, Good Bye Eddie`",
        },
        { type: "paragraph", text: "تا آخر جلسه باید اسم هر سیم را بدانی." },
      ],
    },

    {
      id: "tuning",
      title: "تیونینگ",
      duration: 8,
      blocks: [
        {
          type: "paragraph",
          text: "یک اپ تیونر نصب کن (`GuitarTuna` یا `Fender Tune` یا مشابه). اول گیتار را وصل نکن و با میکروفون گوشی تیون کن.",
        },
        {
          type: "steps",
          title: "قاعده‌ها",
          ordered: true,
          items: [
            "از سیم ۶ شروع کن و به سیم ۱ برس.",
            "همیشه از پایین به سمت نت برو؛ اگر از نت بالاتر رفتی، کمی شل کن و دوباره از پایین بیاور بالا تا تیونینگ ثابت‌تر بماند.",
          ],
        },
        {
          type: "callout",
          variant: "note",
          text: "گیتار یا سیم نو مدام از تیون خارج می‌شود، این طبیعی است و هر جلسه با تیون کردن شروع می‌کنیم.",
        },
      ],
    },

    {
      id: "posture-pick",
      title: "وضعیت بدن و پیک",
      duration: 7,
      blocks: [
        {
          type: "steps",
          items: [
            {
              label: "نشستن",
              text: "پشت راست، گیتار روی پای راست (برای راست‌دست)، بدنه‌ی گیتار نزدیک بدن.",
            },
            {
              label: "دست چپ (فرت)",
              text: "شست پشت گردن، نه دور گردن. انگشت‌ها با نوک انگشت (نه بند وسط) سیم را فشار بدهند و درست پشت فرت باشند (نه وسط فاصله‌ی دو فرت). مهم‌ترین قاعده‌ی تمیز زدن این است.",
            },
            {
              label: "پیک",
              text: "بین شست و اشاره، فقط یک تکه‌ی کوچک از نوکش بیرون باشد. شل بگیر؛ سفت گرفتن مچ را خسته می‌کند.",
            },
            {
              label: "دست راست",
              text: "حرکت از مچ است، نه از کل بازو.",
            },
          ],
        },
      ],
    },

    {
      id: "clean-amp",
      title: "صدای تمیز روی آمپ",
      duration: 5,
      blocks: [
        {
          type: "steps",
          items: [
            "`Gain` پایین (حدود ۲ تا ۳ از ۱۰) تا صدا تمیز باشد.",
            "`Volume` در حدی که راحت بشنوی ولی مزاحم نشوی.",
            "`Bass`، `Mid` و `Treble` همه حدود ۵.",
          ],
        },
        {
          type: "callout",
          variant: "tip",
          title: "نکته",
          text: "صدای تمیز یعنی هر اشتباهت شنیده می‌شود، و این برای یادگیری خوب است. دیستورشن و صدای بلوزی بعداً می‌آید.",
        },
      ],
    },

    {
      id: "single-notes",
      title: "تمرین اصلی: نت‌های تک",
      duration: { min: 10, max: 15 },
      blocks: [
        {
          type: "steps",
          items: [
            {
              label: "تمرین `A` (سیم‌های باز)",
              text: "از سیم ۶ تا سیم ۱، روی هر سیم باز ۴ بار با پیک پایین‌رو بزن. هدف: صدای واضح و بلند بدون درگیر شدن سیم‌های دیگر.",
            },
            {
              label: "تمرین `B` (یک انگشت، یک فرت)",
              text: "روی سیم ۱، انگشت اشاره فرت ۱، وسط فرت ۲، حلقه فرت ۳، کوچک فرت ۴؛ هر نت ۴ بار. سپس همین را روی سیم‌های ۲ تا ۶ تکرار کن.",
            },
          ],
        },
        {
          type: "fretboard",
          frets: 5,
          highlightedNotes: [
            { string: 1, fret: 1, label: "۱" },
            { string: 1, fret: 2, label: "۲" },
            { string: 1, fret: 3, label: "۳" },
            { string: 1, fret: 4, label: "۴" },
          ],
          caption: "تمرین `B` روی سیم ۱. عدد هر نقطه شماره‌ی انگشت است (۱ اشاره، ۲ وسط، ۳ حلقه، ۴ کوچک). روی نقطه بزن تا اسم نت و صدایش را ببینی.",
        },
        {
          type: "callout",
          variant: "warning",
          title: "معیار درستی",
          text: "هر نت باید صاف و بدون وزوز دربیاید. اگر وزوز دارد، انگشت از فرت دور است یا فشار کم است.",
        },
        {
          type: "link",
          to: "/practice?exercise=s1-string1-frets-1-4",
          text: "این تمرین را متحرک ببین",
        },
      ],
    },
  ],

  completion: {
    criteria: [
      { id: "string-names", text: "اسم هر شش سیم را بدون نگاه کردن می‌گویم." },
      { id: "self-tune", text: "گیتار را خودم با اپ تیون می‌کنم." },
      { id: "exercise-b", text: "تمرین `B` را روی حداقل ۳ سیم بدون وزوز می‌زنم." },
    ],
    minRequired: 2,
    note: "اگر ۲ از ۳ مورد را داشتی اشکالی ندارد؛ جلسه‌ی بعد با ۵ دقیقه مرور شروع می‌شود.",
  },

  report: {
    questions: [
      { id: "hardest", question: "کدوم قسمت سخت‌تر بود؟" },
      { id: "buzz", question: "نت‌ها وزوز یا خفگی داشتن، روی کدوم سیم‌ها؟" },
      { id: "pain", question: "انگشت‌ها درد گرفت؟" },
    ],
    hint: "ته انگشت‌ها اولش درد می‌گیرد و این طبیعی است؛ بعد از چند هفته پینه می‌بندد.",
  },
};

export default lesson;
