import type { Tone } from "@/content/network-courses";

/** Tailwind classes per tone. Literal strings so Tailwind can see every class at build time. */
export const toneClass: Record<
  Tone,
  { text: string; bg: string; soft: string; border: string; stroke: string; fill: string; ring: string }
> = {
  cyan: {
    text: "text-cyan-text",
    bg: "bg-accent-cyan",
    soft: "bg-accent-cyan/10",
    border: "border-accent-cyan/45",
    stroke: "stroke-accent-cyan",
    fill: "fill-accent-cyan",
    ring: "ring-accent-cyan/70",
  },
  green: {
    text: "text-green-text",
    bg: "bg-accent-green",
    soft: "bg-accent-green/10",
    border: "border-accent-green/45",
    stroke: "stroke-accent-green",
    fill: "fill-accent-green",
    ring: "ring-accent-green/70",
  },
  amber: {
    text: "text-amber-text",
    bg: "bg-accent-amber",
    soft: "bg-accent-amber/10",
    border: "border-accent-amber/45",
    stroke: "stroke-accent-amber",
    fill: "fill-accent-amber",
    ring: "ring-accent-amber/70",
  },
  red: {
    text: "text-red-text",
    bg: "bg-accent-red",
    soft: "bg-accent-red/10",
    border: "border-accent-red/45",
    stroke: "stroke-accent-red",
    fill: "fill-accent-red",
    ring: "ring-accent-red/70",
  },
  blue: {
    text: "text-blue-text",
    bg: "bg-accent-blue",
    soft: "bg-accent-blue/10",
    border: "border-accent-blue/45",
    stroke: "stroke-accent-blue",
    fill: "fill-accent-blue",
    ring: "ring-accent-blue/70",
  },
  violet: {
    text: "text-violet-text",
    bg: "bg-accent-violet",
    soft: "bg-accent-violet/10",
    border: "border-accent-violet/45",
    stroke: "stroke-accent-violet",
    fill: "fill-accent-violet",
    ring: "ring-accent-violet/70",
  },
  muted: {
    text: "text-muted",
    bg: "bg-muted",
    soft: "bg-muted/10",
    border: "border-muted/40",
    stroke: "stroke-muted",
    fill: "fill-muted",
    ring: "ring-muted/60",
  },
};
