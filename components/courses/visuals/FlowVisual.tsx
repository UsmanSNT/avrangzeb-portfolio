"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import type { FlowPacket, LinkMedium, Tone, Visual } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { BeatCaption, PlayerControls } from "./PlayerControls";
import { linkKey, MediumSample, Scene, useElementWidth, type PlacedNode, type PlacedZone, type Point, type SceneGeometry } from "./Scene";
import { toneClass } from "./tones";
import { readingTime, usePlayer } from "./usePlayer";

type FlowVisualData = Extract<Visual, { kind: "flow" }>;

/** Seconds a packet needs for one cable. */
const HOP_SECONDS = 0.8;

function hops(packet: FlowPacket) {
  return Math.max(1, packet.path.length - 1);
}

/**
 * Start delay (seconds) of every packet in a frame. A `then` packet opens a new group that starts once
 * everything before it has arrived; packets without `then` start together with the previous one.
 */
function startDelays(packets: readonly FlowPacket[]): number[] {
  const delays: number[] = [];
  let groupStart = 0;
  let previousEnd = 0;
  packets.forEach((packet, i) => {
    if (packet.then && i > 0) groupStart = previousEnd;
    delays.push(groupStart);
    previousEnd = Math.max(previousEnd, groupStart + hops(packet) * HOP_SECONDS);
  });
  return delays;
}

/** A packet pill travels along `points`; on arrival it docks on the top edge of the destination device. */
function Packet({
  packet,
  points,
  dock,
  delay,
  reduceMotion,
}: {
  packet: FlowPacket;
  points: readonly Point[];
  dock: number;
  delay: number;
  reduceMotion: boolean;
}) {
  const t = useCourse().copy.visuals;
  const [arrived, setArrived] = useState(reduceMotion);
  const tone = toneClass[packet.drop && arrived ? "red" : (packet.tone ?? "cyan")];
  const end = points[points.length - 1];
  const segments = points.length - 1;
  const times = points.map((_, i) => (segments === 0 ? 1 : i / segments));

  return (
    <>
      {arrived && !packet.drop && !reduceMotion && (
        <motion.span
          className={`pointer-events-none absolute z-[4] rounded-2xl border-2 ${toneClass[packet.tone ?? "cyan"].border}`}
          style={{ left: end.x - 30, top: end.y - 30, width: 60, height: 60 }}
          initial={{ opacity: 0.9, scale: 0.7 }}
          animate={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      )}
      <motion.div
        className="pointer-events-none absolute left-0 top-0 z-20"
        initial={reduceMotion ? { x: end.x, y: end.y } : { x: points[0].x, y: points[0].y, opacity: 0, scale: 0.6 }}
        animate={reduceMotion ? { x: end.x, y: end.y } : { x: points.map((p) => p.x), y: points.map((p) => p.y), opacity: 1, scale: 1 }}
        transition={{
          x: { duration: segments * HOP_SECONDS, times, ease: "easeInOut", delay },
          y: { duration: segments * HOP_SECONDS, times, ease: "easeInOut", delay },
          opacity: { duration: 0.2, delay },
          scale: { duration: 0.25, delay },
        }}
        onAnimationComplete={() => setArrived(true)}
      >
        <motion.span
          className={`block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-2 py-[3px] text-[10px] font-black leading-4 text-inverse shadow-lg shadow-elevation/30 ${tone.bg}`}
          initial={false}
          animate={
            arrived && packet.drop && !reduceMotion
              ? { x: [0, -3, 3, -2, 0], y: -dock, opacity: 0.7 }
              : { x: 0, y: arrived ? -dock : 0, opacity: 1 }
          }
          transition={{ duration: 0.35 }}
        >
          {packet.drop && arrived && (
            <span className="mr-1" aria-label={t.dropped}>
              ✕
            </span>
          )}
          {packet.label}
        </motion.span>
      </motion.div>
    </>
  );
}

function FlowTable({ table, previous }: { table: { title: string; rows: readonly string[] }; previous?: { title: string; rows: readonly string[] } }) {
  const before = new Set(previous && previous.title === table.title ? previous.rows : []);
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
      <p className="border-b border-line px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-cyan-text">{table.title}</p>
      <ul className="space-y-0.5 px-2 py-2 font-mono text-[11px] leading-5 text-secondary sm:text-xs">
        {table.rows.map((row) => (
          <li
            key={row}
            className={`break-words rounded px-1.5 transition-colors duration-700 ${before.has(row) || !previous ? "" : "bg-accent-green/15 text-foreground"}`}
          >
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FlowVisual({ visual }: { visual: FlowVisualData }) {
  const t = useCourse().copy.visuals;
  const [measureRef, width] = useElementWidth();
  const durations = useMemo(
    () =>
      visual.frames.map((frame) => {
        const packets = frame.packets ?? [];
        const delays = startDelays(packets);
        const motionMs = Math.max(0, ...packets.map((packet, i) => (delays[i] + hops(packet) * HOP_SECONDS) * 1000));
        return readingTime(frame.caption, motionMs);
      }),
    [visual.frames],
  );
  const [watch, player] = usePlayer(visual.frames.length, durations);
  const frame = visual.frames[player.index];

  // Columns span 0 … (right-most column + 1); fractional positions sit between columns.
  const cols = visual.cols ?? Math.max(0, ...visual.nodes.map((node) => node.at[0])) + 1;
  const placed: PlacedNode[] = visual.nodes.map((node) => ({
    id: node.id,
    label: node.label,
    device: node.device,
    sub: node.sub,
    x: (node.at[0] + 0.5) / cols,
    row: node.at[1],
    slot: 1 / cols,
  }));
  const zones: PlacedZone[] = (visual.zones ?? []).map((zone) => ({
    label: zone.label,
    tone: zone.tone,
    x1: zone.from[0] / cols,
    x2: (zone.to[0] + 1) / cols,
    row1: zone.from[1],
    row2: zone.to[1],
  }));

  const blocked = new Set([...(visual.blocked ?? []), ...(frame.blocked ?? [])].map(([a, b]) => linkKey(a, b)));
  const active = new Map<string, Tone>();
  (frame.packets ?? []).forEach((packet) =>
    packet.path.slice(1).forEach((id, i) => active.set(linkKey(packet.path[i], id), packet.tone ?? "cyan")),
  );
  const focus = new Set(frame.focus ?? []);
  const media = Array.from(new Set(visual.links.map((link) => link.medium ?? "copper"))) as LinkMedium[];
  const showLegend = media.some((medium) => medium !== "copper") || blocked.size > 0;

  const delays = startDelays(frame.packets ?? []);
  const renderPackets = (geometry: SceneGeometry) =>
    (frame.packets ?? []).map((packet, i) => {
      const points = packet.path.map((id) => geometry.point(id)).filter((p): p is Point => Boolean(p));
      if (points.length < 2) return null;
      return (
        <Packet
          key={`${player.run}-${i}`}
          packet={packet}
          points={points}
          dock={geometry.chip / 2 + 2}
          delay={player.reduceMotion ? 0 : delays[i]}
          reduceMotion={player.reduceMotion}
        />
      );
    });

  return (
    <figure ref={watch} aria-label={t.sceneLabel(visual.title)}>
      <div ref={measureRef} className="relative" role="img" aria-label={visual.title}>
        {width > 0 ? (
          <Scene
            nodes={placed}
            links={visual.links}
            zones={zones}
            width={width}
            blocked={blocked}
            active={active}
            focus={focus}
            reveal
            reduceMotion={player.reduceMotion}
            overlay={renderPackets}
          />
        ) : (
          <div className="h-48" />
        )}
      </div>

      {showLegend && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted" aria-label={t.legendTitle}>
          {media.map((medium) => (
            <li key={medium} className="flex items-center gap-1.5">
              <MediumSample medium={medium} />
              {t.media[medium]}
            </li>
          ))}
          {blocked.size > 0 && (
            <li className="flex items-center gap-1.5">
              <span className="font-black text-red-text" aria-hidden="true">
                ✕
              </span>
              {t.blocked}
            </li>
          )}
        </ul>
      )}

      {frame.table && <FlowTable table={frame.table} previous={visual.frames[player.index - 1]?.table} />}
      <BeatCaption player={player} text={frame.caption} />
      <PlayerControls player={player} />
    </figure>
  );
}
