import { isShape, type CanvasElement, type Point, type Rect, type ShapeElement, type TextElement } from "./elements";
import { NO_FILL } from "./palette";
import { placeText, textBounds } from "./text";

const ELLIPSE_SIDES = 64;

export const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export const centerOf = (r: Rect): Point => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export const growRect = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 });

export function rectFromPoints(a: Point, b: Point): Rect {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

export function insideRect(p: Point, r: Rect): boolean {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;
}

export function unionRects(rects: Rect[]): Rect | null {
  if (rects.length === 0) return null;
  let { x, y } = rects[0];
  let right = x;
  let bottom = y;
  for (const r of rects) {
    x = Math.min(x, r.x);
    y = Math.min(y, r.y);
    right = Math.max(right, r.x + r.w);
    bottom = Math.max(bottom, r.y + r.h);
  }
  return { x, y, w: right - x, h: bottom - y };
}

/** Shapes and texts: elements with a body that arrows attach to and others align with. */
export function isSolid(el: CanvasElement): el is ShapeElement | TextElement {
  return isShape(el) || el.type === "text";
}

export function boundsOf(el: CanvasElement): Rect {
  if (isShape(el)) return { x: el.x, y: el.y, w: el.w, h: el.h };
  if (el.type === "text") return placeText(el).box;
  const line = unionRects(el.points.map((p) => ({ ...p, w: 0, h: 0 })))!;
  return el.text ? unionRects([line, textBounds(placeText(el))])! : line;
}

export function boundsOfAll(elements: CanvasElement[]): Rect | null {
  return unionRects(elements.map(boundsOf));
}

/** The closed outline of a shape, or of the box around a text. */
export function outlineOf(el: ShapeElement | TextElement): Point[] {
  const { x, y, w, h } = boundsOf(el);
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (el.type === "diamond") {
    return [
      { x: cx, y },
      { x: x + w, y: cy },
      { x: cx, y: y + h },
      { x, y: cy },
    ];
  }
  if (el.type === "ellipse") {
    return Array.from({ length: ELLIPSE_SIDES }, (_, i) => {
      const angle = (i / ELLIPSE_SIDES) * Math.PI * 2;
      return { x: cx + (Math.cos(angle) * w) / 2, y: cy + (Math.sin(angle) * h) / 2 };
    });
  }
  return [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ];
}

function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq === 0 ? 0 : clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq, 0, 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

export function distanceToPath(p: Point, points: Point[], closed: boolean): number {
  let nearest = distance(p, points[0]);
  const count = closed ? points.length : points.length - 1;
  for (let i = 0; i < count; i++) {
    nearest = Math.min(nearest, distanceToSegment(p, points[i], points[(i + 1) % points.length]));
  }
  return nearest;
}

export function insidePolygon(p: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** The stretch of the segment a→b that lies inside `r`, as a pair of 0–1 positions (Liang–Barsky). */
export function clipSegment(a: Point, b: Point, r: Rect): [number, number] | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let from = 0;
  let to = 1;
  const edges = [
    [-dx, a.x - r.x],
    [dx, r.x + r.w - a.x],
    [-dy, a.y - r.y],
    [dy, r.y + r.h - a.y],
  ];
  for (const [direction, room] of edges) {
    if (direction === 0) {
      if (room < 0) return null;
    } else if (direction < 0) {
      from = Math.max(from, room / direction);
    } else {
      to = Math.min(to, room / direction);
    }
  }
  return from <= to ? [from, to] : null;
}

/** Whether `p` is on the lines or the text of an element. */
function hitsInk(el: CanvasElement, p: Point, reach: number): boolean {
  if (el.text && insideRect(p, growRect(textBounds(placeText(el)), reach))) return true;
  if (el.type === "text") return false;
  return distanceToPath(p, isShape(el) ? outlineOf(el) : el.points, isShape(el)) <= reach + el.strokeWidth / 2;
}

const isFilled = (el: CanvasElement) => isShape(el) && el.fill !== NO_FILL;

/** Whether `p` is on anything visible. Hollow shapes are not hit through their middle. */
export function hitTest(el: CanvasElement, p: Point, reach: number): boolean {
  return hitsInk(el, p, reach) || (isShape(el) && isFilled(el) && insidePolygon(p, outlineOf(el)));
}

/**
 * What a click at `p` means: the topmost line or text there or else the smallest shape around it, hollow
 * or not. Nothing is picked through a filled shape.
 */
export function pickAt(elements: CanvasElement[], p: Point, reach: number): CanvasElement | undefined {
  let around: ShapeElement | undefined;
  for (let i = elements.length - 1; i >= 0; i--) {
    const el = elements[i];
    if (hitsInk(el, p, reach)) return el;
    if (!isShape(el) || !insidePolygon(p, outlineOf(el))) continue;
    if (!around || el.w * el.h < around.w * around.h) around = el;
    if (isFilled(el)) break;
  }
  return around;
}

/** Whether a selection box touches the element. A box drawn inside a hollow shape leaves that shape alone. */
export function touchesRect(el: CanvasElement, r: Rect): boolean {
  if (el.text && rectsOverlap(textBounds(placeText(el)), r)) return true;
  if (el.type === "text") return false;
  const points = isShape(el) ? outlineOf(el) : el.points;
  if (points.length === 1) return insideRect(points[0], r);
  return points.some((p, i) => {
    const next = points[i + 1] ?? (isShape(el) ? points[0] : null);
    return next !== null && clipSegment(p, next, r) !== null;
  });
}

/** Rotates start→end to the nearest 15° step, keeping its length. */
export function snapAngle(start: Point, end: Point): Point {
  const step = Math.PI / 12;
  const angle = Math.round(Math.atan2(end.y - start.y, end.x - start.x) / step) * step;
  const length = distance(start, end);
  return { x: start.x + Math.cos(angle) * length, y: start.y + Math.sin(angle) * length };
}

/** Moves `end` so that start→end spans a square. */
export function snapSquare(start: Point, end: Point): Point {
  const size = Math.max(Math.abs(end.x - start.x), Math.abs(end.y - start.y));
  return {
    x: start.x + (end.x < start.x ? -size : size),
    y: start.y + (end.y < start.y ? -size : size),
  };
}

/** Drops freehand points that do not change the visible stroke (Ramer–Douglas–Peucker) and trims decimals. */
export function simplifyPath(points: Point[], tolerance: number): Point[] {
  const keep = new Set([0, points.length - 1]);
  const pending: [number, number][] = [[0, points.length - 1]];
  while (pending.length > 0) {
    const [first, last] = pending.pop()!;
    let furthest = -1;
    let gap = tolerance;
    for (let i = first + 1; i < last; i++) {
      const d = distanceToSegment(points[i], points[first], points[last]);
      if (d > gap) [furthest, gap] = [i, d];
    }
    if (furthest > 0) {
      keep.add(furthest);
      pending.push([first, furthest], [furthest, last]);
    }
  }
  return points
    .filter((_, i) => keep.has(i))
    .map((p) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }));
}
