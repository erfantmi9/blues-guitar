import { findNoteExercise } from "../noteExercises";

// Every A from fret 0 to 5: string 6 fret 5 = string 5 open (same pitch), string 3 fret 2, string 1 fret 5; then back
export default findNoteExercise(
  "notes-find-a",
  "پیدا کردن A: چهار جا",
  "هر چهار نت همان A هستند. اولی و دومی هم‌صدا هستند؛ گوش بده.",
  [
    [6, 5],
    [5, 0],
    [3, 2],
    [1, 5],
    [1, 5],
    [3, 2],
    [5, 0],
    [6, 5],
  ],
);
