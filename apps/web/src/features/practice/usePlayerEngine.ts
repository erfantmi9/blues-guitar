import { useCallback, useEffect, useRef, useState } from "react";
import { createMetronome, type BeatEvent, type Metronome } from "@/lib/audio/metronome";
import { useStopOnHidden } from "@/lib/hooks/useStopOnHidden";
import { useWakeLock } from "@/lib/hooks/useWakeLock";
import { positionFromTick, tickLimitFinishingPass, tickLimitWithoutLoop, type PlayConfig, type PlayPosition } from "@/lib/practice";

export type PlayerView =
  | { phase: "idle" }
  | { phase: "count-in"; count: number }
  | { phase: "play"; beatPos: number; loopIndex: number; secondsPerTick: number; tick: number }
  | { phase: "finished" };

type Options = {
  bpm: number;
  /** Manual display offset (ms) */
  visualOffsetMs?: number;
  /** Changing it stops playback (e.g. another exercise or pattern was chosen) */
  resetKey: string;
  /**
   * Called when a tick inside the piece is scheduled (≈120ms before it is heard), with its exact
   * audio-clock time: schedule the piece's own sounds here (notes, rhythm hits).
   */
  onScheduleTick?: (pos: Extract<PlayPosition, { phase: "play" }>, e: BeatEvent) => void;
};

/**
 * Shared playback engine of the TabPlayer and the RhythmPlayer, on top of the metronome scheduler:
 * count-in, loop / one pass, mid-play tempo and loop changes, stop when the page is hidden, wake lock.
 * All view state comes from onBeat (the audio clock), not from a separate timer.
 */
export function usePlayerEngine(config: PlayConfig, { bpm, visualOffsetMs = 0, resetKey, onScheduleTick }: Options) {
  const [metro] = useState<Metronome>(() => createMetronome({ bpm, accent: true }));
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState<PlayerView>({ phase: "idle" });
  const [stoppedByHidden, setStoppedByHidden] = useState(false);

  // Latest values for the metronome callbacks (without re-subscribing)
  const live = useRef({ config, onScheduleTick });
  live.current = { config, onScheduleTick };
  const reachedEnd = useRef(false);

  useEffect(() => {
    const toView = (pos: PlayPosition, e: BeatEvent): PlayerView => {
      if (pos.phase === "count-in") return { phase: "count-in", count: pos.count };
      if (pos.phase === "done") return { phase: "finished" };
      return { phase: "play", beatPos: pos.beatPos, loopIndex: pos.loopIndex, secondsPerTick: e.secondsPerTick, tick: e.tick };
    };

    const offBeat = metro.onBeat((e) => {
      const pos = positionFromTick(e.tick, live.current.config);
      setView(toView(pos, e));
    });

    const offSchedule = metro.onSchedule((e) => {
      const { config: c, onScheduleTick: cb } = live.current;
      if (!cb) return;
      const pos = positionFromTick(e.tick, c);
      if (pos.phase === "play") cb(pos, e);
    });

    const offPlaying = metro.onPlayingChange((p) => {
      setPlaying(p);
      // Natural stop (end of the piece with loop off) → "finished"; manual stop → idle
      setView(p ? { phase: "idle" } : reachedEnd.current ? { phase: "finished" } : { phase: "idle" });
      reachedEnd.current = false;
    });

    return () => {
      offBeat();
      offSchedule();
      offPlaying();
      metro.stop();
    };
  }, [metro]);

  // Mid-play changes
  useEffect(() => metro.setBpm(bpm), [metro, bpm]);
  useEffect(() => metro.setVisualOffsetMs(visualOffsetMs), [metro, visualOffsetMs]);
  useEffect(() => {
    if (!metro.isPlaying()) return;
    // Loop off: finish the current pass and stop; loop on: no limit
    metro.setTickLimit(config.loop ? null : tickLimitFinishingPass(metro.getNextTick(), config));
  }, [metro, config]);

  // Another piece stops playback
  useEffect(() => {
    metro.stop();
    setView({ phase: "idle" });
  }, [metro, resetKey]);

  useStopOnHidden(() => {
    if (metro.isPlaying()) {
      metro.stop();
      setStoppedByHidden(true);
    }
  });
  useWakeLock(playing);

  /** Must be called from the button's onClick (first sound after user gesture, for iOS) */
  const toggle = useCallback(() => {
    if (metro.isPlaying()) {
      metro.stop();
      return;
    }
    const c = live.current.config;
    setStoppedByHidden(false);
    reachedEnd.current = false;
    metro.setBeatsPerBar(c.beatsPerBar);
    metro.setSubdivisions(c.subdivisions);
    metro.setTickLimit(c.loop ? null : tickLimitWithoutLoop(c));
    void metro.start();
  }, [metro]);

  // With loop off, the last event is the last tick; when the metronome stops itself, mark finished
  useEffect(() => {
    if (view.phase === "play" && !config.loop) {
      const lastTick = tickLimitWithoutLoop(config) - 1;
      if (view.tick >= lastTick) reachedEnd.current = true;
    }
  }, [view, config]);

  return { playing, view, toggle, stoppedByHidden };
}
