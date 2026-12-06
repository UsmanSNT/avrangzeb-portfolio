"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import type { Visual } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";

type PinoutData = Extract<Visual, { kind: "pinout" }>;
type Wire = "whiteOrange" | "orange" | "whiteGreen" | "blue" | "whiteBlue" | "green" | "whiteBrown" | "brown";

/** Real insulation colours: these are physical wire colours, so they stay the same in both themes. */
const WIRE_COLOUR: Record<Wire, { hex: string; striped: boolean }> = {
  whiteOrange: { hex: "#f97316", striped: true },
  orange: { hex: "#f97316", striped: false },
  whiteGreen: { hex: "#16a34a", striped: true },
  blue: { hex: "#2563eb", striped: false },
  whiteBlue: { hex: "#2563eb", striped: true },
  green: { hex: "#16a34a", striped: false },
  whiteBrown: { hex: "#92400e", striped: true },
  brown: { hex: "#92400e", striped: false },
};

const T568B: readonly Wire[] = ["whiteOrange", "orange", "whiteGreen", "blue", "whiteBlue", "green", "whiteBrown", "brown"];
const T568A: readonly Wire[] = ["whiteGreen", "green", "whiteOrange", "blue", "whiteBlue", "orange", "whiteBrown", "brown"];
const DATA_PINS = new Set([1, 2, 3, 6]);

function useWirePatterns() {
  const id = useId().replace(/:/g, "");
  const patternId = (wire: Wire) => `${id}-${wire}`;
  const defs = (
    <defs>
      {(Object.keys(WIRE_COLOUR) as Wire[]).map((wire) => {
        const { hex, striped } = WIRE_COLOUR[wire];
        return (
          <pattern key={wire} id={patternId(wire)} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="6" height="6" fill={striped ? "#f1f5f9" : hex} />
            {striped && <rect width="2.6" height="6" fill={hex} />}
          </pattern>
        );
      })}
    </defs>
  );
  return { defs, fill: (wire: Wire) => `url(#${patternId(wire)})` };
}

/** RJ45 plug seen from the contact side, latch away from you, pin 1 on the left. */
function Connector({ wires, title, marked }: { wires: readonly Wire[]; title: string; marked?: boolean }) {
  const reduce = useReducedMotion();
  const { defs, fill } = useWirePatterns();
  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 0 120 140" className="w-full max-w-[11rem]" role="img" aria-label={title}>
        {defs}
        {wires.map((wire, i) => (
          <text key={`n-${i}`} x={19.5 + i * 11.6} y="9" textAnchor="middle" className="fill-muted font-mono text-[8px] font-bold">
            {i + 1}
          </text>
        ))}
        <path d="M8 14h104v80l-10 10H18L8 94z" className="fill-card stroke-line" strokeWidth={1.6} />
        <path d="M8 14h104v24H8z" className="fill-surface" opacity={0.7} />
        {wires.map((wire, i) => (
          <motion.rect
            key={`w-${i}`}
            x={15.5 + i * 11.6}
            y="40"
            width="8"
            height="100"
            rx="2"
            fill={fill(wire)}
            stroke="#0f172a"
            strokeOpacity={0.25}
            strokeWidth={0.6}
            initial={reduce ? false : { scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            style={{ transformOrigin: "50% 100%", transformBox: "fill-box" }}
            transition={{ delay: reduce ? 0 : 0.15 + i * 0.09, duration: 0.35 }}
          />
        ))}
        {wires.map((_, i) => (
          <rect
            key={`p-${i}`}
            x={16.5 + i * 11.6}
            y="17"
            width="6"
            height="19"
            rx="1"
            fill="#d4a017"
            stroke={marked && DATA_PINS.has(i + 1) ? "#f59e0b" : "#a16207"}
            strokeWidth={marked && DATA_PINS.has(i + 1) ? 1.6 : 0.6}
          />
        ))}
        <path d="M26 112h68v28H26z" className="fill-subtle" opacity={0.85} />
      </svg>
      <figcaption className="mt-1 text-xs font-black text-foreground">{title}</figcaption>
    </figure>
  );
}

function PinLegend({ wires }: { wires: readonly Wire[] }) {
  const t = useCourse().copy.visuals.pinout;
  const { defs, fill } = useWirePatterns();
  return (
    <div>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        {defs}
      </svg>
      <ol className="grid grid-cols-2 gap-1.5 text-xs sm:text-sm">
        {wires.map((wire, i) => (
          <li
            key={i}
            className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${DATA_PINS.has(i + 1) ? "border-accent-amber/40 bg-accent-amber/10" : "border-line bg-card"}`}
          >
            <span className="w-4 text-right font-mono text-[11px] font-black text-muted">{i + 1}</span>
            <svg viewBox="0 0 24 8" className="h-2.5 w-6 shrink-0 rounded-sm" aria-hidden="true">
              <rect width="24" height="8" rx="2" fill={fill(wire)} />
            </svg>
            <span className="min-w-0 text-foreground">{t.colors[wire]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Pin-to-pin chart of a whole cable: each wire is drawn from its pin on one end to its pin on the other. */
function CableChart({ left, right, leftTitle, rightTitle }: { left: readonly Wire[]; right: readonly Wire[]; leftTitle: string; rightTitle: string }) {
  const reduce = useReducedMotion();
  const t = useCourse().copy.visuals.pinout;
  const { defs, fill } = useWirePatterns();
  const row = (pin: number) => 22 + pin * 20;
  return (
    <figure>
      <svg viewBox="0 0 300 190" className="w-full" role="img" aria-label={`${leftTitle} — ${rightTitle}`}>
        {defs}
        <text x="8" y="12" textAnchor="start" className="fill-foreground text-[10px] font-black">
          {leftTitle}
        </text>
        <text x="292" y="12" textAnchor="end" className="fill-foreground text-[10px] font-black">
          {rightTitle}
        </text>
        {left.map((wire, i) => {
          const j = right.indexOf(wire);
          const crossed = i !== j;
          const { hex, striped } = WIRE_COLOUR[wire];
          const d = `M64 ${row(i)} C 150 ${row(i)}, 150 ${row(j)}, 236 ${row(j)}`;
          return (
            <g key={wire}>
              <motion.path
                d={d}
                fill="none"
                stroke={hex}
                strokeWidth={crossed ? 3.4 : 2.6}
                strokeDasharray={striped ? "7 4" : undefined}
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: reduce ? 0 : 0.2 + i * 0.18, duration: 0.6, ease: "easeInOut" }}
              />
              {[
                [8, i],
                [240, j],
              ].map(([x, pin]) => (
                <g key={x}>
                  <rect
                    x={x}
                    y={row(pin) - 7}
                    width="52"
                    height="14"
                    rx="3"
                    className={DATA_PINS.has(pin + 1) ? "fill-accent-amber/15 stroke-accent-amber/50" : "fill-card stroke-line"}
                    strokeWidth={1}
                  />
                  <rect x={x + 18} y={row(pin) - 3.5} width="30" height="7" rx="2" fill={fill(wire)} />
                  <text x={x + 9} y={row(pin) + 3.5} textAnchor="middle" className="fill-muted font-mono text-[9px] font-black">
                    {pin + 1}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-xs leading-5 text-muted">{t.pairNote}</figcaption>
    </figure>
  );
}

export function PinoutVisual({ mode }: PinoutData) {
  const t = useCourse().copy.visuals.pinout;
  if (mode === "t568b") {
    return (
      <div className="grid items-start gap-4 sm:grid-cols-[11rem_1fr]">
        <Connector wires={T568B} title={t.standard("T568B")} marked />
        <div>
          <PinLegend wires={T568B} />
          <p className="mt-3 text-xs leading-5 text-muted">{t.holdNote}</p>
        </div>
      </div>
    );
  }
  if (mode === "compare") {
    return (
      <div>
        <div className="grid grid-cols-2 gap-3">
          <Connector wires={T568A} title={t.standard("T568A")} marked />
          <Connector wires={T568B} title={t.standard("T568B")} marked />
        </div>
        <p className="mt-3 text-xs leading-5 text-muted">{t.pairNote}</p>
      </div>
    );
  }
  const straight = mode === "straight";
  return (
    <div>
      <p className="mb-2 text-sm font-black text-foreground">{straight ? t.straight : t.crossover}</p>
      <CableChart
        left={straight ? T568B : T568A}
        right={T568B}
        leftTitle={`${t.endA} · ${straight ? "T568B" : "T568A"}`}
        rightTitle={`${t.endB} · T568B`}
      />
    </div>
  );
}
