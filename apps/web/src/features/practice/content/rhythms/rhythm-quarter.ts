import type { RhythmPattern } from "@bg/shared";

const pattern: RhythmPattern = {
  id: "rhythm-quarter",
  title: "سیاه: یک ضرب",
  description: "هر ضرب یک نت سیاه؛ با هر کلیک یک ضربه.",
  bpmDefault: 60,
  beatsPerBar: 4,
  bars: 2,
  slotsPerBeat: 1,
  hits: [0, 1, 2, 3, 4, 5, 6, 7],
};

export default pattern;
