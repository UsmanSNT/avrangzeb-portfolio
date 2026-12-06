"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";
import type { Visual } from "@/content/network-courses";
import { BeatCaption, PlayerControls } from "./PlayerControls";
import { toneClass } from "./tones";
import { readingTime, usePlayer } from "./usePlayer";

type EncapData = Extract<Visual, { kind: "encap" }>;

/** A packet as a row of blocks; headers slide in (or out) beat by beat. */
export function EncapVisual({ frames }: EncapData) {
  const durations = useMemo(() => frames.map((frame) => readingTime(frame.caption, 700)), [frames]);
  const [watch, player] = usePlayer(frames.length, durations);
  const frame = frames[player.index];

  return (
    <figure ref={watch}>
      <div className="flex min-h-7 items-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={frame.label}
            className="rounded-md border border-accent-cyan/40 bg-accent-cyan/10 px-2 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-cyan-text"
            initial={player.reduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={player.reduceMotion ? undefined : { opacity: 0, y: 4 }}
            transition={{ duration: 0.18 }}
          >
            {frame.label}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="mt-3 flex min-h-[3.75rem] items-stretch gap-1" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          {frame.blocks.map((block) => {
            const tone = toneClass[block.tone];
            return (
              <motion.div
                key={block.id}
                layout={!player.reduceMotion}
                initial={player.reduceMotion ? false : { opacity: 0, y: -18, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={player.reduceMotion ? undefined : { opacity: 0, y: 18, scale: 0.85 }}
                transition={{ type: "spring", stiffness: 320, damping: 30 }}
                className={`flex min-w-0 items-center justify-center rounded-lg border px-1 py-2 text-center text-[10.5px] font-bold leading-tight sm:px-2 sm:text-xs ${tone.border} ${tone.soft} ${tone.text}`}
                style={{ flexGrow: block.size ?? 1, flexBasis: 0 }}
              >
                <span className="break-words [overflow-wrap:anywhere]">{block.text}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <p className="sr-only">{frame.blocks.map((block) => block.text).join(" | ")}</p>

      <BeatCaption player={player} text={frame.caption} />
      <PlayerControls player={player} />
    </figure>
  );
}
