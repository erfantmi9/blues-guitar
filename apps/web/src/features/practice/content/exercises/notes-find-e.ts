import { findNoteExercise } from "../noteExercises";

// Every E from fret 0 to 5: string 6 open, string 4 fret 2, string 2 fret 5 = string 1 open (same pitch); then back
export default findNoteExercise(
  "notes-find-e",
  "پیدا کردن E: چهار جا",
  "همه E هستند. سومی و چهارمی هم‌صدا هستند.",
  [
    [6, 0],
    [4, 2],
    [2, 5],
    [1, 0],
    [1, 0],
    [2, 5],
    [4, 2],
    [6, 0],
  ],
);
