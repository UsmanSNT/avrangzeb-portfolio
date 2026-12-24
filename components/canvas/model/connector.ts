import type { LinearElement, Point } from "./elements";

/** Free space around a label that interrupts its line. */
export const LABEL_GAP = 6;
/** The least that has to stay visible of a line on either side of its label. */
const MIN_SHAFT = 10;

const lengthOf = ([a, b]: LinearElement["points"]) => Math.hypot(b.x - a.x, b.y - a.y);

/** Length of the arrowhead, which shrinks along with very short arrows. Plain lines have none. */
export function headLength(el: LinearElement): number {
  return el.type === "arrow" ? Math.min(8 + el.strokeWidth * 3, lengthOf(el.points) * 0.6) : 0;
}

/** Center of a label: on the middle of the line or, where that would hide most of a short line, next to it. */
export function labelCenter(el: LinearElement, width: number, height: number): Point {
  const [a, b] = el.points;
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const length = lengthOf(el.points);
  if (length === 0 || width === 0) return middle;

  const u = { x: (b.x - a.x) / length, y: (b.y - a.y) / length };
  const w = width + LABEL_GAP * 2;
  const h = height + LABEL_GAP * 2;
  const hidden = Math.min(w / Math.abs(u.x), h / Math.abs(u.y));
  if ((length - hidden) / 2 - headLength(el) >= MIN_SHAFT) return middle;

  // To the right of steep lines, above flat ones.
  const side = Math.sign(Math.abs(u.y) > Math.abs(u.x) ? u.y : u.x);
  const offset = (w * Math.abs(u.y) + h * Math.abs(u.x) + el.strokeWidth + headLength(el)) / 2;
  return { x: middle.x + u.y * side * offset, y: middle.y - u.x * side * offset };
}
