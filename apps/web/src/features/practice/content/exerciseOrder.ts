/**
 * List order follows the recommended lesson order (s1, s2, then the notes lessons, then s3, s4);
 * within a group by id. notes-string-* run from string 6 down to 1, as in the lessons.
 * An id with an unknown prefix goes last, so a new exercise is never hidden.
 */
const GROUP_ORDER = ["s1-", "s2-", "notes-string-", "notes-find-", "s3-", "s4-"];
const groupOf = (id: string) => {
  const i = GROUP_ORDER.findIndex((p) => id.startsWith(p));
  return i === -1 ? GROUP_ORDER.length : i;
};
export const compareExercises = (a: { id: string }, b: { id: string }) =>
  groupOf(a.id) - groupOf(b.id) ||
  (a.id.startsWith("notes-string-") && b.id.startsWith("notes-string-") ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id));
