/**
 * "Is the learner in the middle of something?" — any audio engine playing (metronome, TabPlayer,
 * backing track, rhythm player) or a lesson session timer running/paused. Used to hold back an app
 * update reload so it never cuts a practice short. No React here (the hook is a thin wrapper).
 */
import { useSyncExternalStore } from "react";

const active = new Set<string>();
const listeners = new Set<() => void>();
let snapshot = false;

function emit() {
  const next = active.size > 0;
  if (next === snapshot) return;
  snapshot = next;
  listeners.forEach((l) => l());
}

/** Mark one source (a unique id per engine or timer) as busy or not */
export function setBusy(id: string, busy: boolean): void {
  if (busy) active.add(id);
  else active.delete(id);
  emit();
}

export const isBusy = (): boolean => snapshot;

export function subscribeBusy(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Re-renders when practice starts or stops */
export const useIsBusy = (): boolean => useSyncExternalStore(subscribeBusy, isBusy, () => false);

let counter = 0;
/** A unique id for a busy source */
export const busyId = (kind: string) => `${kind}-${++counter}`;
