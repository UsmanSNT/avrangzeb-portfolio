import type { Point, Rect, ShapeElement, TextElement } from "./elements";
import { clamp, rectFromPoints } from "./geometry";
import { labelMinSize, placeText } from "./text";

/** Named by the edges it drags, so "ne" moves the top and the right one. */
export type HandleId = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";

const MIN_SIZE = 8;
const FONT_RANGE = [8, 200] as const;

export const cornersOf = (r: Rect): Point[] => [
  { x: r.x, y: r.y },
  { x: r.x + r.w, y: r.y },
  { x: r.x + r.w, y: r.y + r.h },
  { x: r.x, y: r.y + r.h },
];

/** The handle of `frame` under `p`. Edges are thinner targets than corners. */
export function handleAt(frame: Rect, p: Point, reach: number, cornersOnly: boolean): HandleId | null {
  const pick = (within: number): HandleId | "" => {
    const near = (a: number, b: number) => Math.abs(a - b) <= within;
    const vertical = near(p.y, frame.y) ? "n" : near(p.y, frame.y + frame.h) ? "s" : "";
    const horizontal = near(p.x, frame.x) ? "w" : near(p.x, frame.x + frame.w) ? "e" : "";
    return `${vertical}${horizontal}` as HandleId | "";
  };
  const corner = pick(reach);
  if (corner.length === 2) return corner as HandleId;
  if (cornersOnly) return null;
  const insideX = p.x > frame.x && p.x < frame.x + frame.w;
  const insideY = p.y > frame.y && p.y < frame.y + frame.h;
  const edge = pick(reach * 0.6);
  if ((edge === "n" || edge === "s") && insideX) return edge;
  return (edge === "e" || edge === "w") && insideY ? edge : null;
}

export function handleCursor(handle: HandleId): string {
  if (handle === "n" || handle === "s") return "ns-resize";
  if (handle === "e" || handle === "w") return "ew-resize";
  return handle === "ne" || handle === "sw" ? "nesw-resize" : "nwse-resize";
}

/** Which edges the handle moves, as positions of the dragged box after moving by `d`. */
export function draggedEdges(origin: Rect, handle: HandleId, d: Point): { x: number | null; y: number | null } {
  return {
    x: handle.includes("w") ? origin.x + d.x : handle.includes("e") ? origin.x + origin.w + d.x : null,
    y: handle.includes("n") ? origin.y + d.y : handle.includes("s") ? origin.y + origin.h + d.y : null,
  };
}

function dragRect(origin: Rect, handle: HandleId, d: Point, keepRatio: boolean): Rect {
  const left = handle.includes("w");
  const top = handle.includes("n");
  const edges = draggedEdges(origin, handle, d);
  const anchor = { x: left ? origin.x + origin.w : origin.x, y: top ? origin.y + origin.h : origin.y };
  const moving = {
    x: edges.x ?? origin.x + origin.w,
    y: edges.y ?? origin.y + origin.h,
  };
  if (keepRatio && handle.length === 2) {
    const scale = Math.max(Math.abs(moving.x - anchor.x) / origin.w, Math.abs(moving.y - anchor.y) / origin.h);
    moving.x = anchor.x + Math.sign(moving.x - anchor.x || 1) * origin.w * scale;
    moving.y = anchor.y + Math.sign(moving.y - anchor.y || 1) * origin.h * scale;
  }
  return rectFromPoints(anchor, moving);
}

/** Resizes a shape without letting it get smaller than its label. The opposite side stays put. */
export function resizeShape(origin: ShapeElement, handle: HandleId, d: Point, keepRatio: boolean): ShapeElement {
  const rect = dragRect(origin, handle, d, keepRatio);
  const min = labelMinSize(origin, rect.w);
  const w = Math.max(rect.w, min.w, MIN_SIZE);
  const h = Math.max(rect.h, min.h, MIN_SIZE);
  return {
    ...origin,
    x: handle.includes("w") ? rect.x + rect.w - w : rect.x,
    y: handle.includes("n") ? rect.y + rect.h - h : rect.y,
    w,
    h,
  };
}

/** Free text has no box of its own: dragging a corner scales the font. */
export function resizeText(origin: TextElement, handle: HandleId, d: Point): TextElement {
  const { box } = placeText(origin);
  const rect = dragRect(box, handle, d, true);
  const fontSize = clamp(Math.round((origin.fontSize * rect.h) / box.h), ...FONT_RANGE);
  const next = placeText({ ...origin, fontSize }).box;
  return {
    ...origin,
    fontSize,
    x: handle.includes("w") ? box.x + box.w - next.w : box.x,
    y: handle.includes("n") ? box.y + box.h - next.h : box.y,
  };
}
