"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useCourse } from "../CourseProvider";
import type { Player } from "./usePlayer";

const iconButton =
  "flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-secondary transition-colors hover:border-accent-cyan/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40";

/** Beat dots plus previous / play-pause / next. Hidden when there is only one beat. */
export function PlayerControls({ player }: { player: Player }) {
  const t = useCourse().copy.visuals;
  if (player.count < 2) return null;
  const replay = player.atEnd && !player.playing;
  const ToggleIcon = player.playing ? Pause : replay ? RotateCcw : Play;
  const toggleLabel = player.playing ? t.pause : replay ? t.replay : t.play;

  return (
    <div className="mt-3 flex items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
        {Array.from({ length: player.count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => player.goTo(i)}
            aria-label={t.goTo(i + 1)}
            aria-current={i === player.index ? "step" : undefined}
            className="flex h-6 items-center px-0.5"
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-300 ${
                i === player.index ? "w-6 bg-accent-cyan" : i < player.index ? "w-2.5 bg-accent-green/70" : "w-2.5 bg-line"
              }`}
            />
          </button>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button type="button" className={iconButton} onClick={player.previous} disabled={player.index === 0} aria-label={t.previous} title={t.previous}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${iconButton} border-accent-cyan/40 text-cyan-text`}
          onClick={player.toggle}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          <ToggleIcon className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" className={iconButton} onClick={player.next} disabled={player.atEnd} aria-label={t.next} title={t.next}>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Caption of the current beat, announced politely to screen readers. */
export function BeatCaption({ player, text }: { player: Player; text: string }) {
  const t = useCourse().copy.visuals;
  return (
    <div className="mt-3 min-h-[4.5rem] rounded-xl border border-line bg-card px-4 py-3" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={player.index}
          initial={player.reduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={player.reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="text-sm leading-6 text-foreground"
        >
          {player.count > 1 && (
            <span className="mr-2 rounded-md bg-accent-cyan/12 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-text">
              {t.beat(player.index + 1, player.count)}
            </span>
          )}
          {text}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
