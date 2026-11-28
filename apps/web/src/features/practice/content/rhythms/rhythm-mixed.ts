import type { RhythmPattern } from "@bg/shared";

const pattern: RhythmPattern = {
  id: "rhythm-mixed",
  title: "ترکیب سیاه و چنگ",
  description: "در هر میزان: ضرب ۱ سیاه، ضرب ۲ دو چنگ، ضرب ۳ سیاه، ضرب ۴ دو چنگ.",
  bpmDefault: 60,
  beatsPerBar: 4,
  bars: 2,
  slotsPerBeat: 2,
  hits: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15],
};

export default pattern;
