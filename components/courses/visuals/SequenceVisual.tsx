"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import type { Visual } from "@/content/network-courses";
import { BeatCaption, PlayerControls } from "./PlayerControls";
import { readingTime, usePlayer } from "./usePlayer";

type SequenceData = Extract<Visual, { kind: "sequence" }>;

const ARROW_SECONDS = 0.7;

/** Lifeline diagram: each message is drawn as an arrow between two actors, one after another. */
export function SequenceVisual({ actors, messages }: SequenceData) {
  const durations = useMemo(() => messages.map((m) => readingTime(m.note ?? m.label, ARROW_SECONDS * 1000)), [messages]);
  const [watch, player] = usePlayer(messages.length, durations);
  const lanes = actors.length;
  const centre = (lane: number) => ((lane + 0.5) / lanes) * 100;
  const hasNotes = messages.some((m) => m.note);
  const current = messages[player.index];

  return (
    <figure ref={watch}>
      <div className="relative">
        <div className="relative grid gap-2" style={{ gridTemplateColumns: `repeat(${lanes}, minmax(0, 1fr))` }}>
          {actors.map((actor) => (
            <span
              key={actor}
              className="mx-auto max-w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-center text-[11px] font-bold leading-tight text-cyan-text shadow-sm shadow-elevation/10 sm:text-sm"
            >
              {actor}
            </span>
          ))}
        </div>

        <div className="relative mt-2 pb-1">
          {actors.map((actor, lane) => (
            <span
              key={actor}
              className="absolute bottom-0 top-0 w-px -translate-x-1/2 border-l border-dashed border-line"
              style={{ left: `${centre(lane)}%` }}
              aria-hidden="true"
            />
          ))}

          <ol className="relative space-y-1">
            {messages.map((message, index) => {
              const shown = player.reduceMotion || index <= player.index;
              const isCurrent = !player.reduceMotion && index === player.index;
              const toRight = message.to > message.from;
              const left = centre(Math.min(message.from, message.to));
              const span = Math.abs(centre(message.to) - centre(message.from));
              const mid = left + span / 2;
              const labelWidth = Math.max(span, 66);
              const labelLeft = Math.min(Math.max(mid - labelWidth / 2, 0), 100 - labelWidth);
              const color = toRight ? "text-cyan-text" : "text-green-text";
              const bar = toRight ? "bg-accent-cyan" : "bg-accent-green";

              return (
                <motion.li
                  key={`${index}-${message.label}`}
                  className="relative pt-1"
                  animate={{ opacity: shown ? 1 : 0.18 }}
                  transition={{ duration: 0.25 }}
                >
                  <p
                    className="relative px-1 text-center text-[12px] font-semibold leading-5 text-foreground sm:text-sm"
                    style={{ marginLeft: `${labelLeft}%`, width: `${labelWidth}%` }}
                  >
                    <span className="rounded bg-background box-decoration-clone px-1">
                      <span className={`mr-1 font-mono text-[11px] font-bold ${color}`} aria-hidden="true">
                        {index + 1}.
                      </span>
                      {message.label}
                    </span>
                  </p>
                  <div className="relative h-4" aria-hidden="true">
                    <motion.span
                      key={isCurrent ? `run-${player.run}` : "static"}
                      className={`absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full ${bar}`}
                      style={{ left: `${left}%`, width: `${span}%`, originX: toRight ? 0 : 1 }}
                      initial={isCurrent ? { scaleX: 0 } : false}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: ARROW_SECONDS, ease: "easeInOut" }}
                    />
                    <span
                      className={`absolute top-1/2 -translate-y-1/2 text-[13px] leading-none ${color} ${toRight ? "-translate-x-full" : ""}`}
                      style={{ left: `${toRight ? left + span : left}%` }}
                    >
                      {toRight ? "▶" : "◀"}
                    </span>
                    {isCurrent && (
                      <motion.span
                        key={`dot-${player.run}`}
                        className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${bar} shadow-[0_0_10px] shadow-accent-cyan/60`}
                        initial={{ left: `${toRight ? left : left + span}%`, opacity: 1 }}
                        animate={{ left: `${toRight ? left + span : left}%`, opacity: [1, 1, 0] }}
                        transition={{ duration: ARROW_SECONDS, ease: "easeInOut", opacity: { duration: ARROW_SECONDS + 0.3, times: [0, 0.8, 1] } }}
                      />
                    )}
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>

      {hasNotes && current && <BeatCaption player={player} text={current.note ?? current.label} />}
      {!player.reduceMotion && <PlayerControls player={player} />}
    </figure>
  );
}
