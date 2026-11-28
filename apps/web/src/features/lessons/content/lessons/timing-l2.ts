import type { Lesson } from "@bg/shared";
import { rhythmHref } from "@/features/practice/tabs";

const lesson: Lesson = {
  id: "timing-l2",
  stageId: "foundation-timing",
  session: 8,
  title: "سه‌تایی، دولاچنگ و میزان",
  goal: "سه‌تایی و دولاچنگ را بشماری و بزنی و بدانی عددهای بالا و پایین میزان چه می‌گویند.",
  duration: { min: 30, max: 35 },

  sections: [
    {
      id: "review-warmup",
      title: "مرور و گرم کردن",
      duration: 5,
      blocks: [
        { type: "paragraph", text: "تیون کن. الگوی «ترکیب سیاه و چنگ» را یک بار در ۶۰ `BPM` بزن." },
        { type: "link", to: rhythmHref("rhythm-mixed"), text: "الگوی «ترکیب سیاه و چنگ» در پخش‌کننده‌ی ریتم" },
      ],
    },

    {
      id: "triplets",
      title: "سه‌تایی",
      duration: 6,
      blocks: [
        {
          type: "paragraph",
          text: "سه‌تایی (`Triplet`) یعنی یک ضرب را سه قسمت مساوی کنی. شمارش: `1-trip-let 2-trip-let 3-trip-let 4-trip-let`. شافل همین تقسیم‌بندی است، با این فرق که قسمت وسط را نمی‌زنی (بلند-کوتاه). الگوهای «سه‌تایی» و «شافل» را بشنو و بشمار.",
        },
        { type: "rhythm", patternId: "rhythm-triplets" },
        { type: "rhythm", patternId: "rhythm-shuffle-feel" },
        { type: "link", to: rhythmHref("rhythm-triplets"), text: "الگوی «سه‌تایی» در پخش‌کننده‌ی ریتم" },
        { type: "link", to: rhythmHref("rhythm-shuffle-feel"), text: "الگوی «شافل» در پخش‌کننده‌ی ریتم" },
      ],
    },

    {
      id: "sixteenths",
      title: "دولاچنگ",
      duration: 6,
      blocks: [
        {
          type: "paragraph",
          text: "دولاچنگ (`Sixteenth note`) یعنی یک ضرب را چهار قسمت مساوی کنی. شمارش: `1 e & a 2 e & a 3 e & a 4 e & a`. چهار نت در هر ضرب است، پس اول خیلی آهسته (۵۰ `BPM`). پیک: پایین‌رو، بالا‌رو، پایین‌رو، بالا‌رو.",
        },
        { type: "rhythm", patternId: "rhythm-sixteenth" },
        { type: "link", to: rhythmHref("rhythm-sixteenth"), text: "الگوی «دولاچنگ» در پخش‌کننده‌ی ریتم" },
      ],
    },

    {
      id: "time-signature",
      title: "میزان",
      duration: 5,
      blocks: [
        {
          type: "paragraph",
          text: "عدد بالای میزان می‌گوید چند ضرب در میزان است و عدد پایین می‌گوید هر ضرب چه نتی است (۴ = سیاه، ۸ = چنگ). `4/4`: چهار ضرب سیاه، رایج‌ترین حالت. `3/4`: سه ضرب سیاه، حس والس (`1 2 3`). `12/8`: دوازده نت چنگ در میزان که سه‌تا‌سه‌تا دسته می‌شوند، یعنی چهار ضرب سه‌قسمتی؛ حس بلوز آهسته، مثل شمارش `1-trip-let`.",
        },
        { type: "link", to: rhythmHref("rhythm-waltz"), text: "الگوی «والس ۳/۴» در پخش‌کننده‌ی ریتم" },
      ],
    },

    {
      id: "practice",
      title: "تمرین",
      duration: { min: 8, max: 13 },
      blocks: [
        {
          type: "paragraph",
          text: "ترتیب: (۱) سه‌تایی روی سیم ۵ باز (۵۰ `BPM`). (۲) شافل (۶۰ `BPM`). (۳) دولاچنگ روی یک سیم باز (۵۰ `BPM`). (۴) والس ۳/۴ (۶۰ `BPM`). هر کدام اول با شمارش بلند و پا، بعد روی گیتار. پایت هرگز نایستد.",
        },
      ],
    },
  ],

  completion: {
    criteria: [
      { id: "triplet-shuffle", text: "سه‌تایی و شافل را با شمارش `1-trip-let` ۲ میزان درست می‌زنم و فرقشان را می‌گویم." },
      { id: "sixteenth", text: "دولاچنگ را ۲ میزان در ۵۰ `BPM` بدون توقف با پیک رفت‌وبرگشت می‌زنم." },
      { id: "meters", text: "می‌گویم `3/4` و `4/4` چه فرقی دارند." },
    ],
    minRequired: 2,
    note: "۲ از ۳ کافی است.",
  },

  report: {
    questions: [
      { id: "triplet-vs-shuffle", question: "سه‌تایی و شافل را از هم تشخیص دادی؟" },
      { id: "right-hand", question: "در دولاچنگ دست راست قفل شد یا ریتم تند شد؟" },
      { id: "three-four", question: "۳/۴ را حس کردی؟" },
      { id: "top-bpm", question: "بالاترین `BPM` راحت برای دولاچنگ چند بود؟" },
    ],
  },
};

export default lesson;
