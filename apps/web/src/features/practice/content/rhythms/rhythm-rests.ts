import type { RhythmPattern } from "@bg/shared";

const pattern: RhythmPattern = {
  id: "rhythm-rests",
  title: "سکوت هم شمرده می‌شود",
  description: "ضرب ۲ در میزان اول و ضرب ۳ در میزان دوم سکوت است؛ شمارش ادامه دارد.",
  bpmDefault: 60,
  beatsPerBar: 4,
  bars: 2,
  slotsPerBeat: 1,
  hits: [0, 2, 3, 4, 5, 7],
};

export default pattern;
