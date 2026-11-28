import type { RhythmPattern } from "@bg/shared";

const pattern: RhythmPattern = {
  id: "rhythm-eighth",
  title: "چنگ: نیم‌ضرب",
  description: "دو چنگ در هر ضرب: روی عدد و روی «و» (`&`).",
  bpmDefault: 60,
  beatsPerBar: 4,
  bars: 2,
  slotsPerBeat: 2,
  hits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
};

export default pattern;
