"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useMemo } from "react";
import type { DeviceModel, DeviceVisual as DeviceVisualData } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { PANELS, type Spot } from "./panels";
import { PlayerControls } from "./PlayerControls";
import { readingTime, usePlayer } from "./usePlayer";

/** Guided tour of a real device: a spotlight moves from part to part; any part can be picked by hand. */
export function DeviceVisual({ visual }: { visual: DeviceVisualData }) {
  const t = useCourse().copy.visuals;
  const clipId = useId().replace(/:/g, "");
  const panel = PANELS[visual.model as DeviceModel] as (typeof PANELS)[DeviceModel];
  const spots = panel.spots as Record<string, Spot>;
  const durations = useMemo(() => visual.parts.map((part) => readingTime(part.text, 500)), [visual.parts]);
  const [watch, player] = usePlayer(visual.parts.length, durations);
  const active = visual.parts[player.index];
  const spot = spots[active.id];
  const tall = panel.shape === "tall";
  const pad = 3;
  const rect = { x: spot.x - pad, y: spot.y - pad, width: spot.w + pad * 2, height: spot.h + pad * 2 };
  const spring = player.reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 220, damping: 28 };

  return (
    <figure ref={watch}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-sm font-black text-foreground">{visual.title}</span>
        <span className="text-[11px] text-muted">{t.partsHint}</span>
      </figcaption>

      <div className={tall ? "grid items-start gap-4 sm:grid-cols-[minmax(0,15rem)_1fr]" : ""}>
        <div className="relative mx-auto w-full" style={{ maxWidth: panel.maxWidth }}>
          <svg viewBox={`0 0 ${panel.width} ${panel.height}`} className="block w-full" role="img" aria-label={visual.title}>
            <defs>
              <clipPath id={clipId}>
                <motion.rect initial={false} animate={rect} transition={spring} rx={6} />
              </clipPath>
            </defs>
            {/* Spotlight: the whole device faded, then the active part drawn again at full strength. */}
            <g opacity={0.4}>{panel.art}</g>
            <g clipPath={`url(#${clipId})`}>{panel.art}</g>
            <motion.rect
              initial={false}
              animate={rect}
              transition={spring}
              rx={6}
              fill="none"
              className="stroke-accent-cyan"
              strokeWidth={2.2}
              style={{ filter: "drop-shadow(0 0 6px rgba(34, 211, 238, 0.65))" }}
            />
          </svg>
          {visual.parts.map((part, index) => {
            const s = spots[part.id];
            const [mx, my] = s.marker ?? [s.x, s.y];
            const isActive = index === player.index;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => player.goTo(index)}
                aria-label={part.label}
                aria-pressed={isActive}
                className={`absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-mono text-[10px] font-black shadow-md shadow-elevation/40 transition-all duration-300 sm:h-6 sm:w-6 sm:text-[11px] ${
                  isActive ? "scale-110 border-accent-cyan bg-accent-cyan text-inverse" : "border-line bg-card text-foreground hover:border-accent-cyan/60"
                }`}
                style={{ left: `${(mx / panel.width) * 100}%`, top: `${(my / panel.height) * 100}%` }}
              >
                {index + 1}
              </button>
            );
          })}
        </div>

        <div className={tall ? "" : "mt-4"}>
          <ol className="flex flex-wrap gap-1.5" aria-label={t.partsTour}>
            {visual.parts.map((part, index) => {
              const isActive = index === player.index;
              return (
                <li key={part.id}>
                  <button
                    type="button"
                    onClick={() => player.goTo(index)}
                    aria-pressed={isActive}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                      isActive
                        ? "border-accent-cyan/60 bg-accent-cyan/10 text-foreground"
                        : "border-line bg-card text-secondary hover:border-accent-cyan/40 hover:text-foreground"
                    }`}
                  >
                    <span className={`font-mono text-[11px] ${isActive ? "text-cyan-text" : "text-muted"}`}>{index + 1}</span>
                    {part.label}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-3 min-h-[5.5rem] rounded-xl border border-line bg-card px-4 py-3" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={player.reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={player.reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                <p className="text-sm font-black text-cyan-text">
                  {player.index + 1}. {active.label}
                </p>
                <p className="mt-1 text-sm leading-6 text-secondary">{active.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <PlayerControls player={player} />
        </div>
      </div>
    </figure>
  );
}
