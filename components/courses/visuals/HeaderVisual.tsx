"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { Visual } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { toneClass } from "./tones";

type HeaderData = Extract<Visual, { kind: "header" }>;

/** Protocol header drawn to scale: every cell is as wide as its field's bit count. Tap a field for details. */
export function HeaderVisual({ title, rowBits, fields }: HeaderData) {
  const t = useCourse().copy.visuals;
  const reduce = useReducedMotion();
  const firstHighlighted = fields.findIndex((field) => field.tone);
  const [selected, setSelected] = useState(Math.max(0, firstHighlighted));
  const field = fields[selected];
  const marks = [0, rowBits / 4, rowBits / 2, (rowBits * 3) / 4, rowBits - 1].filter((n, i, all) => all.indexOf(n) === i);

  return (
    <figure>
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-sm font-black text-foreground">{title}</span>
        <span className="text-[11px] text-muted">{t.headerHint}</span>
      </figcaption>

      <div className="relative mb-1 h-4 font-mono text-[10px] text-subtle" aria-label={t.headerRuler}>
        {marks.map((mark) => (
          <span key={mark} className="absolute -translate-x-1/2" style={{ left: `${((mark + 0.5) / rowBits) * 100}%` }}>
            {mark}
          </span>
        ))}
      </div>

      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${rowBits}, minmax(0, 1fr))` }}>
        {fields.map((item, index) => {
          const isSelected = index === selected;
          const tone = toneClass[item.tone ?? "cyan"];
          const span = Math.min(item.bits, rowBits);
          const rowSpan = item.bits > rowBits ? Math.min(2, Math.ceil(item.bits / rowBits)) : 1;
          return (
            <motion.button
              key={item.name}
              type="button"
              onClick={() => setSelected(index)}
              aria-pressed={isSelected}
              title={item.name}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : index * 0.04, duration: 0.2 }}
              className={`flex min-h-10 min-w-0 flex-col items-center justify-center overflow-hidden rounded-md border px-0.5 py-1 text-center transition-colors ${
                isSelected
                  ? `${tone.border} ${tone.soft} ${tone.text}`
                  : item.tone
                    ? `${tone.border} bg-card text-foreground`
                    : "border-line bg-card text-secondary hover:border-accent-cyan/40"
              }`}
              style={{ gridColumn: `span ${span} / span ${span}`, gridRow: rowSpan > 1 ? `span ${rowSpan} / span ${rowSpan}` : undefined }}
            >
              <span className="w-full truncate text-[10px] font-bold leading-tight sm:text-[11px]">{item.short ?? item.name}</span>
              {span >= 8 && <span className="font-mono text-[9px] leading-tight text-muted">{item.bits}</span>}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-3 rounded-xl border border-line bg-card px-4 py-3" aria-live="polite">
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-black text-foreground">
          {field.name}
          <span className="font-mono text-[11px] font-bold text-cyan-text">{t.headerBits(field.bits)}</span>
        </p>
        <p className="mt-1 text-sm leading-6 text-secondary">{field.detail}</p>
      </div>
    </figure>
  );
}
