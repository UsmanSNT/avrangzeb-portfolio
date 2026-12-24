import type { CanvasElement, Rect } from "./elements";
import { boundsOf, isSolid, rectsOverlap } from "./geometry";

/** A line drawn while dragging to show what the selection is aligned with. */
export interface Guide {
  axis: "x" | "y";
  at: number;
  from: number;
  to: number;
}

interface Snap {
  dx: number;
  dy: number;
  guides: Guide[];
}

export const NO_SNAP: Snap = { dx: 0, dy: 0, guides: [] };

const EPSILON = 0.01;

/** Boxes that something being dragged can align with: every other shape and text in the visible `area`. */
export function snapTargets(elements: CanvasElement[], dragged: ReadonlySet<string>, area: Rect): Rect[] {
  return elements
    .filter((el) => isSolid(el) && !dragged.has(el.id))
    .map(boundsOf)
    .filter((box) => rectsOverlap(box, area));
}

/** Leading edge, middle and trailing edge of a box along one axis. */
const linesOf = (r: Rect, axis: "x" | "y"): number[] =>
  axis === "x" ? [r.x, r.x + r.w / 2, r.x + r.w] : [r.y, r.y + r.h / 2, r.y + r.h];

function snapAxis(box: Rect, targets: Rect[], axis: "x" | "y", threshold: number): number {
  let best = 0;
  let bestGap = threshold;
  for (const target of targets) {
    for (const line of linesOf(target, axis)) {
      for (const own of linesOf(box, axis)) {
        const gap = Math.abs(line - own);
        if (gap < bestGap) [best, bestGap] = [line - own, gap];
      }
    }
  }
  return best;
}

function guidesFor(box: Rect, targets: Rect[], axis: "x" | "y"): Guide[] {
  const guides = new Map<number, Guide>();
  const extent = (r: Rect): [number, number] => (axis === "x" ? [r.y, r.y + r.h] : [r.x, r.x + r.w]);
  for (const target of targets) {
    for (const at of linesOf(target, axis)) {
      if (!linesOf(box, axis).some((own) => Math.abs(own - at) < EPSILON)) continue;
      const known = guides.get(at);
      const ends = [...extent(box), ...extent(target), ...(known ? [known.from, known.to] : [])];
      guides.set(at, { axis, at, from: Math.min(...ends), to: Math.max(...ends) });
    }
  }
  return [...guides.values()];
}

/** Pulls a box onto the edges and center lines of nearby boxes, on each requested axis. */
export function snapBox(box: Rect, targets: Rect[], threshold: number, axes: { x: boolean; y: boolean }): Snap {
  const dx = axes.x ? snapAxis(box, targets, "x", threshold) : 0;
  const dy = axes.y ? snapAxis(box, targets, "y", threshold) : 0;
  const settled = { ...box, x: box.x + dx, y: box.y + dy };
  return {
    dx,
    dy,
    guides: [
      ...(axes.x ? guidesFor(settled, targets, "x") : []),
      ...(axes.y ? guidesFor(settled, targets, "y") : []),
    ],
  };
}
