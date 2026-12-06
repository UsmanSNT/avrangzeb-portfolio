"use client";

import { motion } from "framer-motion";
import type { Visual } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { BeatCaption, PlayerControls } from "./PlayerControls";
import { readingTime, usePlayer } from "./usePlayer";

type BitsData = Extract<Visual, { kind: "bits" }>;

const toInt = (address: string) => address.split(".").reduce((acc, octet) => ((acc << 8) | Number(octet)) >>> 0, 0);
const toDotted = (value: number) => [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
const toBits = (value: number) => value.toString(2).padStart(32, "0");

function BitRow({
  label,
  value,
  prefix,
  mode,
  reduceMotion,
}: {
  label: string;
  value: number;
  prefix: number;
  mode: "address" | "mask" | "result";
  reduceMotion: boolean;
}) {
  const bits = toBits(value);
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-line bg-card px-3 py-2.5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="text-[11px] font-black uppercase tracking-[0.12em] text-muted">{label}</span>
        <span className="font-mono text-sm font-bold text-foreground">
          {toDotted(value)}
          <span className="text-muted">/{prefix}</span>
        </span>
      </div>
      <p className="mt-1.5 flex flex-wrap font-mono text-[11px] leading-6 sm:text-sm" aria-hidden="true">
        {bits.split("").map((bit, i) => {
          const network = i < prefix;
          const colour = network
            ? "text-cyan-text"
            : mode === "result"
              ? "rounded-sm bg-accent-green/15 text-green-text"
              : mode === "mask"
                ? "text-subtle"
                : "text-green-text";
          return (
            <span
              key={i}
              className={`inline-block w-[1ch] text-center ${colour} ${i > 0 && i % 8 === 0 ? "ml-[1.2ch]" : ""} ${i === prefix ? "border-l-2 border-accent-amber" : ""}`}
            >
              {bit}
            </span>
          );
        })}
      </p>
    </motion.div>
  );
}

/** Address, mask, network and broadcast in binary, revealed one row per beat. */
export function BitsVisual({ address, prefix }: BitsData) {
  const t = useCourse().copy.visuals.bits;
  const ip = toInt(address);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hostCount = prefix >= 31 ? 2 ** (32 - prefix) : 2 ** (32 - prefix) - 2;
  const captions = [t.ipNote, t.maskNote(prefix), t.andNote, t.broadcastNote];
  const durations = captions.map((caption) => readingTime(caption, 500));
  const [watch, player] = usePlayer(captions.length, durations);
  const shown = player.reduceMotion ? captions.length - 1 : player.index;

  return (
    <figure ref={watch}>
      <div className="mb-3">
        <div className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">
          <span className="bg-accent-cyan" style={{ width: `${(prefix / 32) * 100}%` }} />
          <span className="flex-1 bg-accent-green" />
        </div>
        <p className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-[11px] font-black uppercase tracking-[0.08em]">
          <span className="text-cyan-text">{t.networkPart(prefix)}</span>
          <span className="text-green-text">{t.hostPart(32 - prefix)}</span>
        </p>
      </div>

      <div className="space-y-2">
        <BitRow label={t.address} value={ip} prefix={prefix} mode="address" reduceMotion={player.reduceMotion} />
        {shown >= 1 && <BitRow label={t.mask} value={mask} prefix={prefix} mode="mask" reduceMotion={player.reduceMotion} />}
        {shown >= 2 && <BitRow label={t.network} value={network} prefix={prefix} mode="result" reduceMotion={player.reduceMotion} />}
        {shown >= 3 && <BitRow label={t.broadcast} value={broadcast} prefix={prefix} mode="result" reduceMotion={player.reduceMotion} />}
      </div>

      {shown >= 3 && prefix < 31 && (
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            [t.firstHost, toDotted(network + 1)],
            [t.lastHost, toDotted(broadcast - 1)],
            [t.hosts, String(hostCount)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-accent-green/35 bg-accent-green/10 px-2 py-2">
              <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-muted">{label}</dt>
              <dd className="mt-0.5 break-all font-mono text-xs font-bold text-foreground sm:text-sm">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {!player.reduceMotion && <BeatCaption player={player} text={captions[player.index]} />}
      {!player.reduceMotion && <PlayerControls player={player} />}
    </figure>
  );
}
