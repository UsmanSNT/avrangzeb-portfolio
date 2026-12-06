"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import type { Visual } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { PlayerControls } from "./PlayerControls";
import { toneClass } from "./tones";
import { readingTime, usePlayer } from "./usePlayer";

type TimelineData = Extract<Visual, { kind: "timeline" }>;

/** States that follow one another; a marker walks down the track beat by beat. */
export function TimelineVisual({ stages }: TimelineData) {
  const t = useCourse().copy.visuals;
  const durations = useMemo(() => stages.map((stage) => readingTime(stage.note, 400)), [stages]);
  const [watch, player] = usePlayer(stages.length, durations);
  const current = player.reduceMotion ? -1 : player.index;

  return (
    <figure ref={watch}>
      <ol className="relative">
        {stages.map((stage, index) => {
          const tone = toneClass[stage.tone ?? "cyan"];
          const done = current > index;
          const isCurrent = current === index;
          const last = index === stages.length - 1;
          return (
            <li key={stage.label} className="relative flex gap-3 pb-3 last:pb-0" aria-current={isCurrent ? "step" : undefined}>
              {!last && (
                <span className="absolute bottom-0 left-[15px] top-8 w-0.5 overflow-hidden rounded bg-line" aria-hidden="true">
                  <motion.span
                    className="block w-full bg-accent-green"
                    initial={false}
                    animate={{ height: done || current === -1 ? "100%" : "0%" }}
                    transition={{ duration: 0.4 }}
                  />
                </span>
              )}
              <span
                className={`relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-black transition-colors duration-300 ${
                  isCurrent ? `${tone.border} ${tone.bg} text-inverse` : done ? "border-accent-green/60 bg-accent-green/15 text-green-text" : `border-line bg-card ${tone.text}`
                }`}
                aria-hidden="true"
              >
                {done ? "✓" : index + 1}
              </span>
              <motion.div
                className={`min-w-0 flex-1 rounded-xl border px-3 py-2 transition-colors duration-300 ${isCurrent ? `${tone.border} ${tone.soft}` : "border-line bg-card"}`}
                animate={{ opacity: current === -1 || isCurrent || done ? 1 : 0.6 }}
              >
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={`text-sm font-black ${isCurrent ? tone.text : "text-foreground"}`}>{stage.label}</span>
                  {stage.duration && (
                    <span className="rounded-md border border-line bg-background px-1.5 py-px font-mono text-[10px] font-bold text-muted">{stage.duration}</span>
                  )}
                  {isCurrent && <span className={`ml-auto text-[10px] font-black uppercase tracking-[0.14em] ${tone.text}`}>{t.timelineNow}</span>}
                </p>
                <p className="mt-0.5 text-[13px] leading-5 text-secondary sm:text-sm sm:leading-6">{stage.note}</p>
              </motion.div>
            </li>
          );
        })}
      </ol>
      {!player.reduceMotion && <PlayerControls player={player} />}
    </figure>
  );
}
