"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Visual } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { DeviceGlyph, deviceTone } from "./DeviceGlyph";
import { toneClass } from "./tones";

export function StackVisual({ layers }: Extract<Visual, { kind: "stack" }>) {
  const reduce = useReducedMotion();
  return (
    <ol className="space-y-1.5">
      {layers.map((layer, index) => (
        <motion.li
          key={layer.label}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : index * 0.07, duration: 0.25 }}
          className={`flex flex-col gap-0.5 rounded-lg border px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
            layer.accent ? "border-accent-cyan/40 bg-accent-cyan/10" : "border-line bg-card"
          }`}
        >
          <span className="text-sm font-bold text-foreground">{layer.label}</span>
          {layer.note && <span className="text-xs text-muted sm:text-right sm:text-sm">{layer.note}</span>}
        </motion.li>
      ))}
    </ol>
  );
}

export function PacketVisual({ layers }: Extract<Visual, { kind: "packet" }>) {
  return (
    <div className="space-y-2 font-mono text-xs leading-6 sm:text-sm">
      {layers.map((layer) => (
        <div key={layer.name} className="overflow-hidden rounded-lg border border-line bg-card">
          <p className="border-b border-line bg-surface px-3 py-1.5 font-bold text-cyan-text">▾ {layer.name}</p>
          <dl className="px-3 py-1.5">
            {layer.fields.map((field) => (
              <div
                key={field.name}
                className={`flex flex-wrap gap-x-2 rounded px-1 ${field.highlight ? "bg-accent-cyan/15 text-foreground" : "text-secondary"}`}
              >
                <dt className="text-muted">{field.name}:</dt>
                <dd className="min-w-0 break-words">{field.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

/** Two to four things side by side: a table on wide screens, one card per compared thing on phones. */
export function CompareVisual({ columns, rows }: Extract<Visual, { kind: "compare" }>) {
  const t = useCourse().copy.visuals;
  const reduce = useReducedMotion();
  const header = (column: (typeof columns)[number]) => {
    const tone = toneClass[column.tone ?? (column.device ? deviceTone[column.device] : "cyan")];
    return (
      <span className={`flex items-center gap-2 font-black ${tone.text}`}>
        {column.device ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-card">
            <DeviceGlyph kind={column.device} className="h-6 w-6" />
          </span>
        ) : (
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.bg}`} aria-hidden="true" />
        )}
        <span className="text-sm leading-tight">{column.title}</span>
      </span>
    );
  };

  return (
    <div>
      <div className="hidden overflow-hidden rounded-xl border border-line sm:block">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <thead className="bg-surface">
            <tr>
              <th scope="col" className="w-[26%] px-3 py-2.5 text-[11px] font-black uppercase tracking-[0.14em] text-muted">
                {t.compareCriterion}
              </th>
              {columns.map((column) => (
                <th key={column.title} scope="col" className="px-3 py-2.5">
                  {header(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <motion.tr
                key={row.label}
                className="border-t border-line bg-card align-top"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 0.1 + index * 0.08 }}
              >
                <th scope="row" className="px-3 py-2.5 text-xs font-bold leading-5 text-secondary">
                  {row.label}
                </th>
                {row.values.map((value, i) => (
                  <td key={i} className="px-3 py-2.5 leading-6 text-foreground">
                    {value}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phones: one card per compared thing, its criteria listed inside. */}
      <div className="space-y-2 sm:hidden">
        {columns.map((column, index) => (
          <motion.section
            key={column.title}
            className="overflow-hidden rounded-xl border border-line bg-card"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : 0.1 + index * 0.08 }}
          >
            <h3 className="border-b border-line bg-surface px-3 py-2">{header(column)}</h3>
            <dl className="space-y-2 px-3 py-2.5">
              {rows.map((row) => (
                <div key={row.label}>
                  <dt className="text-[10px] font-black uppercase tracking-[0.12em] text-muted">{row.label}</dt>
                  <dd className="text-sm leading-6 text-foreground">{row.values[index]}</dd>
                </div>
              ))}
            </dl>
          </motion.section>
        ))}
      </div>
    </div>
  );
}
