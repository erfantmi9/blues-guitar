import type { RhythmPattern } from "@bg/shared";

const pattern: RhythmPattern = {
  id: "rhythm-half-whole",
  title: "سفید و گرد",
  description: "میزان اول دو سفید (هر کدام ۲ ضرب)، میزان دوم یک گرد (۴ ضرب)؛ بین ضربه‌ها نت را نگه دار.",
  bpmDefault: 60,
  beatsPerBar: 4,
  bars: 2,
  slotsPerBeat: 1,
  hits: [0, 2, 4],
};

export default pattern;
