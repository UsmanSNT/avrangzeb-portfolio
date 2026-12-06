"use client";

import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/** How long a beat stays on screen: time for the motion plus time to read the caption. */
export function readingTime(text: string, motionMs = 0): number {
  return motionMs + Math.min(5600, Math.max(2200, text.length * 42));
}

export type Player = {
  index: number;
  count: number;
  playing: boolean;
  /** Changes every time a beat is (re)entered, so its animation can restart even on the same index. */
  run: number;
  reduceMotion: boolean;
  atEnd: boolean;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  goTo: (index: number) => void;
};

/**
 * Plays `count` beats one after another, holding each for `durations[i]` milliseconds.
 * Returns a ref callback for the visual's outer element (autoplay starts the first time it scrolls
 * into view) and the player state. With reduced motion nothing plays on its own.
 */
export function usePlayer(
  count: number,
  durations: readonly number[],
): [watch: (element: HTMLElement | null) => void, player: Player] {
  const reduceMotion = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);
  /** Set once the animation has started or the learner has taken control; autoplay never kicks in again. */
  const [started, setStarted] = useState(false);

  const enter = useCallback((nextIndex: number) => {
    setIndex(nextIndex);
    setRun((value) => value + 1);
  }, []);

  const watch = useCallback(
    (element: HTMLElement | null) => {
      if (!element || started || reduceMotion || count < 2 || typeof IntersectionObserver === "undefined") return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          setStarted(true);
          setPlaying(true);
        },
        { threshold: 0.45 },
      );
      observer.observe(element);
      return () => observer.disconnect();
    },
    [count, reduceMotion, started],
  );

  const duration = durations[index] ?? 3000;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index >= count - 1) {
        setPlaying(false);
      } else {
        enter(index + 1);
      }
    }, duration);
    return () => window.clearTimeout(timer);
  }, [playing, index, run, count, duration, enter]);

  const atEnd = index >= count - 1;

  const stopAndGo = (target: number) => {
    setStarted(true);
    setPlaying(false);
    enter(Math.max(0, Math.min(count - 1, target)));
  };

  const player: Player = {
    index,
    count,
    playing,
    run,
    reduceMotion,
    atEnd,
    toggle: () => {
      setStarted(true);
      if (playing) {
        setPlaying(false);
        return;
      }
      if (atEnd) enter(0);
      setPlaying(true);
    },
    next: () => stopAndGo(index + 1),
    previous: () => stopAndGo(index - 1),
    goTo: stopAndGo,
  };
  return [watch, player];
}
