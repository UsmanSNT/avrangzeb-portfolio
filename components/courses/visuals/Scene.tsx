"use client";

import { motion } from "framer-motion";
import { useCallback, useState, type ReactNode } from "react";
import type { DeviceKind, LinkMedium, SceneLink, Tone } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { DeviceGlyph, deviceTone } from "./DeviceGlyph";
import { toneClass } from "./tones";

/** Width of an element, kept up to date with a ResizeObserver. 0 until the first measurement. */
export function useElementWidth(): [(element: HTMLElement | null) => void, number] {
  const [width, setWidth] = useState(0);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    setWidth(element.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export type PlacedNode = {
  id: string;
  label: string;
  device: DeviceKind;
  sub?: string;
  /** Horizontal centre as a share of the scene width (0–1). */
  x: number;
  row: number;
  /** Share of the width this node may use for its label. */
  slot: number;
};

export type PlacedZone = { label: string; tone: Tone; x1: number; x2: number; row1: number; row2: number };

export type Point = { x: number; y: number };

export type SceneGeometry = {
  width: number;
  height: number;
  chip: number;
  point: (id: string) => Point | undefined;
};

export const linkKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

const MEDIUM_STYLE: Record<LinkMedium, { stroke: string; width: number; dash?: string; halo?: string; haloWidth?: number }> = {
  copper: { stroke: "stroke-subtle", width: 2 },
  fiber: { stroke: "stroke-accent-amber", width: 2.2 },
  wireless: { stroke: "stroke-accent-cyan", width: 2, dash: "1 6" },
  serial: { stroke: "stroke-accent-violet", width: 2, dash: "9 5" },
  trunk: { stroke: "stroke-accent-cyan", width: 1.6, halo: "stroke-accent-cyan", haloWidth: 7 },
  tunnel: { stroke: "stroke-accent-green", width: 2, dash: "6 5", halo: "stroke-accent-green", haloWidth: 12 },
  console: { stroke: "stroke-accent-blue", width: 1.8, dash: "3 4" },
};

/** Small sample of each cable style, used by legends. */
export function MediumSample({ medium }: { medium: LinkMedium }) {
  const style = MEDIUM_STYLE[medium];
  return (
    <svg viewBox="0 0 28 10" className="h-2.5 w-7 shrink-0" aria-hidden="true">
      {style.halo && <line x1="1" y1="5" x2="27" y2="5" className={style.halo} strokeWidth={Math.min(style.haloWidth ?? 0, 8)} strokeOpacity={0.25} />}
      <line x1="1" y1="5" x2="27" y2="5" className={style.stroke} strokeWidth={style.width} strokeDasharray={style.dash} strokeLinecap="round" />
    </svg>
  );
}

function layoutConstants(width: number, hasZones: boolean) {
  const chip = width < 420 ? 44 : 52;
  return {
    chip,
    rowHeight: hasZones ? 136 : 118,
    // Room above the first row for a packet docked on top of a device (and for zone labels).
    top: hasZones ? 30 : 16,
  };
}

function labelWidthFor(node: PlacedNode, width: number) {
  return Math.max(72, Math.min(132, node.slot * width - 4));
}

/** Height a node takes under its chip: one or two label lines, plus the monospaced detail line. */
function textBlock(node: PlacedNode, width: number) {
  const lines = node.label.length * 6.6 > labelWidthFor(node, width) ? 2 : 1;
  return 8 + lines * 15 + (node.sub ? 14 : 0);
}

/** Where along a link its label (and blocked mark) sits: middle for horizontal cables, lower for vertical ones. */
function labelPoint(a: Point, b: Point): Point {
  const t = Math.abs(a.y - b.y) < 12 ? 0.5 : 0.62;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

type SceneProps = {
  nodes: readonly PlacedNode[];
  links: readonly SceneLink[];
  zones?: readonly PlacedZone[];
  width: number;
  blocked?: ReadonlySet<string>;
  /** Links lit up because a packet travels on them, with the packet colour. */
  active?: ReadonlyMap<string, Tone>;
  focus?: ReadonlySet<string>;
  /** Fade nodes and cables in one row after another. */
  reveal?: boolean;
  reduceMotion: boolean;
  overlay?: (geometry: SceneGeometry) => ReactNode;
};

export function Scene({ nodes, links, zones = [], width, blocked, active, focus, reveal, reduceMotion, overlay }: SceneProps) {
  const t = useCourse().copy.visuals;
  const { chip, rowHeight, top } = layoutConstants(width, zones.length > 0);
  const lastRow = Math.max(0, ...nodes.map((node) => node.row));
  const nodeBlock = chip + Math.max(0, ...nodes.map((node) => textBlock(node, width)));
  const lastBlock = chip + Math.max(0, ...nodes.filter((node) => node.row === lastRow).map((node) => textBlock(node, width)));
  const height = top + lastRow * rowHeight + lastBlock + (zones.length ? 10 : 2);
  const centres = new Map(nodes.map((node) => [node.id, { x: node.x * width, y: top + node.row * rowHeight + chip / 2 }]));
  const geometry: SceneGeometry = { width, height, chip, point: (id) => centres.get(id) };
  const animateIn = reveal && !reduceMotion;

  return (
    <div className="relative" style={{ height }}>
      {zones.map((zone) => {
        const tone = toneClass[zone.tone];
        const left = zone.x1 * width + 4;
        const right = zone.x2 * width - 4;
        const zoneTop = top + zone.row1 * rowHeight - 22;
        const bottom = top + zone.row2 * rowHeight + nodeBlock + 4;
        return (
          <div
            key={zone.label}
            className={`absolute rounded-2xl border border-dashed ${tone.border} ${tone.soft}`}
            style={{ left, width: right - left, top: zoneTop, height: bottom - zoneTop }}
          >
            <span
              className={`absolute left-2.5 top-1 truncate text-[10px] font-black uppercase tracking-[0.12em] ${tone.text}`}
              style={{ maxWidth: right - left - 16 }}
            >
              {zone.label}
            </span>
          </div>
        );
      })}

      <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {links.map((link, index) => {
          const a = centres.get(link.a);
          const b = centres.get(link.b);
          if (!a || !b) return null;
          const key = linkKey(link.a, link.b);
          const isBlocked = blocked?.has(key);
          const style = MEDIUM_STYLE[link.medium ?? "copper"];
          const activeTone = active?.get(key);
          const delay = animateIn ? 0.15 + index * 0.06 : 0;
          return (
            <g key={key}>
              {style.halo && (
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={style.halo} strokeWidth={style.haloWidth} strokeOpacity={0.16} strokeLinecap="round" />
              )}
              {/* Fade, not pathLength: pathLength would replace the dash pattern that tells cable types apart. */}
              <motion.line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className={isBlocked ? "stroke-accent-red" : style.stroke}
                strokeWidth={style.width}
                strokeDasharray={isBlocked ? "4 5" : style.dash}
                strokeLinecap="round"
                initial={animateIn ? { opacity: 0 } : false}
                animate={{ opacity: isBlocked ? 0.75 : 1 }}
                transition={{ duration: 0.45, delay }}
              />
              {activeTone && !isBlocked && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className={`${toneClass[activeTone].stroke} ${reduceMotion ? "" : "course-flow-dash"}`}
                  strokeWidth={3}
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}
      </svg>

      {links.map((link) => {
        const a = centres.get(link.a);
        const b = centres.get(link.b);
        const key = linkKey(link.a, link.b);
        const isBlocked = blocked?.has(key);
        if (!a || !b || (!link.label && !isBlocked)) return null;
        const p = labelPoint(a, b);
        return (
          <div
            key={`label-${key}`}
            className="pointer-events-none absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1"
            style={{ left: p.x, top: p.y }}
          >
            {isBlocked && (
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full border border-accent-red/60 bg-background text-[11px] font-black text-red-text"
                title={t.blocked}
              >
                ✕
              </span>
            )}
            {link.label && (
              <span className="whitespace-nowrap rounded-md border border-line bg-background/95 px-1.5 py-px font-mono text-[10px] font-semibold text-muted">
                {link.label}
              </span>
            )}
          </div>
        );
      })}

      {nodes.map((node) => {
        const centre = centres.get(node.id);
        if (!centre) return null;
        const tone = deviceTone[node.device];
        const isFocused = focus?.has(node.id);
        return (
          <motion.div
            key={node.id}
            className="absolute z-[5] flex -translate-x-1/2 flex-col items-center text-center"
            style={{ left: centre.x, top: centre.y - chip / 2, width: labelWidthFor(node, width) }}
            initial={animateIn ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: animateIn ? node.row * 0.12 : 0 }}
          >
            <span
              className={`flex items-center justify-center rounded-xl border bg-card shadow-md shadow-elevation/20 transition-all duration-300 ${toneClass[tone].text} ${
                isFocused ? `${toneClass.cyan.border} ring-2 ${toneClass.cyan.ring} ring-offset-2 ring-offset-background` : "border-line"
              }`}
              style={{ width: chip, height: chip }}
            >
              <DeviceGlyph kind={node.device} className="h-[78%] w-[78%]" />
            </span>
            <span className="mt-1.5 rounded bg-background/90 px-1 text-[11px] font-semibold leading-tight text-foreground sm:text-xs">
              {node.label}
            </span>
            {node.sub && (
              <span
                className={`mt-0.5 whitespace-nowrap rounded bg-background/90 px-0.5 font-mono leading-tight tracking-[-0.03em] text-muted ${width < 340 ? "text-[9px]" : "text-[10px]"}`}
              >
                {node.sub}
              </span>
            )}
          </motion.div>
        );
      })}

      {overlay?.(geometry)}
    </div>
  );
}
