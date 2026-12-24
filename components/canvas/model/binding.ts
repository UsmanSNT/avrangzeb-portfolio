import {
  isLinear,
  type Binding,
  type CanvasElement,
  type LinearElement,
  type Point,
  type ShapeElement,
  type TextElement,
} from "./elements";
import { boundsOf, centerOf, clamp, distance, distanceToPath, insidePolygon, isSolid, outlineOf } from "./geometry";

/** Space left between an arrow's tip and the shape it points at. */
const GAP = 6;
/** Arrows dropped this close to the middle are aimed exactly at it, which keeps diagrams tidy. */
const CENTER_PULL = 0.35;
/** Keeps off-center arrows from sliding along the very edge of their target. */
const MAX_FOCUS = 0.85;
/** Dropping deeper than this into a big unlabeled shape means "inside this container", not "attach to it". */
const CONTAINER_DEPTH = 60;

export type BindTarget = ShapeElement | TextElement;
export type ArrowEnd = "start" | "end";

/**
 * The element an arrow end would attach to at `p`. Nested shapes resolve to the innermost one, and a
 * shape that also holds the arrow's `other` end is skipped: that arrow is drawn inside it, not to it.
 */
export function bindTargetAt(elements: CanvasElement[], p: Point, reach: number, other?: Point): BindTarget | null {
  let best: BindTarget | null = null;
  let bestArea = Infinity;
  for (const el of elements) {
    if (!isSolid(el)) continue;
    const outline = outlineOf(el);
    const depth = distanceToPath(p, outline, true);
    const inside = insidePolygon(p, outline);
    if (inside ? !el.text && depth > CONTAINER_DEPTH : depth > reach) continue;
    if (other && insidePolygon(other, outline)) continue;
    const { w, h } = boundsOf(el);
    if (w * h <= bestArea) {
      best = el;
      bestArea = w * h;
    }
  }
  return best;
}

/** Half of the target's extent along the unit vector `n`. */
function halfExtent(target: BindTarget, n: Point): number {
  const { w, h } = boundsOf(target);
  const x = (w / 2) * Math.abs(n.x);
  const y = (h / 2) * Math.abs(n.y);
  if (target.type === "ellipse") return Math.hypot(x, y);
  return target.type === "diamond" ? Math.max(x, y) : x + y;
}

/** Unit vector at `angle`, and the one perpendicular to it. */
function axes(angle: number): { u: Point; n: Point } {
  const u = { x: Math.cos(angle), y: Math.sin(angle) };
  return { u, n: { x: -u.y, y: u.x } };
}

const angleBetween = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
const along = (p: Point, u: Point, by: number): Point => ({ x: p.x + u.x * by, y: p.y + u.y * by });
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;

function focusAt(target: BindTarget, p: Point, lineAngle: number): number {
  const { n } = axes(lineAngle);
  const center = centerOf(boundsOf(target));
  const offset = (p.x - center.x) * n.x + (p.y - center.y) * n.y;
  const focus = offset / Math.max(halfExtent(target, n), 1);
  return Math.abs(focus) < CENTER_PULL ? 0 : clamp(focus, -MAX_FOCUS, MAX_FOCUS);
}

/** Puts one end of an arrow at `p` and attaches it to whatever is there. Without a `reach` the end stays free. */
export function placeEnd(
  el: LinearElement,
  end: ArrowEnd,
  p: Point,
  elements: CanvasElement[],
  reach: number | null,
): LinearElement {
  const isStart = end === "start";
  const other = el.points[isStart ? 1 : 0];
  const points: [Point, Point] = isStart ? [p, other] : [other, p];
  const target = reach === null ? null : bindTargetAt(elements, p, reach, other);
  const taken = (isStart ? el.end : el.start)?.id;
  const binding =
    target && target.id !== taken ? { id: target.id, focus: focusAt(target, p, angleBetween(...points)) } : null;
  return isStart ? { ...el, points, start: binding } : { ...el, points, end: binding };
}

/** How far a ray from `from` along `u` travels before it leaves the target for good. */
function exitDistance(target: BindTarget, from: Point, u: Point): number {
  const outline = outlineOf(target);
  let furthest = 0;
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    const edge = { x: b.x - a.x, y: b.y - a.y };
    const toEdge = { x: a.x - from.x, y: a.y - from.y };
    const slope = cross(u, edge);
    if (Math.abs(slope) < 1e-9) return;
    const position = cross(toEdge, u) / slope;
    if (position >= 0 && position <= 1) furthest = Math.max(furthest, cross(toEdge, edge) / slope);
  });
  return furthest;
}

const sameSpot = (a: Point, b: Point) => distance(a, b) < 0.01;

/**
 * Recomputes the attached ends of one arrow. Each end contributes a center and a signed offset from
 * it; the arrow lies on the one line that passes both centers at exactly those offsets, and is then
 * trimmed to the outlines of its targets. Free ends stay where they are.
 */
function route(el: LinearElement, byId: ReadonlyMap<string, CanvasElement>): LinearElement {
  if (!el.start && !el.end) return el;

  const resolve = (binding: Binding | null) => {
    if (!binding) return null;
    const target = byId.get(binding.id);
    return target && isSolid(target) ? { binding, target } : null;
  };
  const from = resolve(el.start);
  const to = resolve(el.end);
  const start = from ? el.start : null;
  const end = to ? el.end : null;

  const c1 = from ? centerOf(boundsOf(from.target)) : el.points[0];
  const c2 = to ? centerOf(boundsOf(to.target)) : el.points[1];
  const reach = distance(c1, c2);

  let points = el.points;
  if ((from || to) && reach > 1) {
    const direct = angleBetween(c1, c2);
    const across = axes(direct).n;
    const offset1 = from ? from.binding.focus * halfExtent(from.target, across) : 0;
    const offset2 = to ? to.binding.focus * halfExtent(to.target, across) : 0;
    const { u, n } = axes(direct - Math.asin(clamp((offset1 - offset2) / reach, -1, 1)));

    const p1 = along(c1, n, offset1);
    const p2 = along(c2, n, offset2);
    const exit1 = from ? exitDistance(from.target, p1, u) : 0;
    const exit2 = to ? exitDistance(to.target, p2, { x: -u.x, y: -u.y }) : 0;
    const visible = (p2.x - p1.x) * u.x + (p2.y - p1.y) * u.y - exit1 - exit2;
    // Overlapping targets leave no room between their outlines, so the arrow joins their middles instead.
    const gap = Math.min(GAP, visible / 4);
    points =
      visible > 0 ? [along(p1, u, exit1 + (from ? gap : 0)), along(p2, u, -exit2 - (to ? gap : 0))] : [p1, p2];
  }

  const unchanged =
    start === el.start && end === el.end && sameSpot(points[0], el.points[0]) && sameSpot(points[1], el.points[1]);
  return unchanged ? el : { ...el, points, start, end };
}

/** Brings every attached arrow up to date with its targets and lets go of targets that no longer exist. */
export function routeAll(elements: CanvasElement[]): CanvasElement[] {
  if (!elements.some((el) => isLinear(el) && (el.start || el.end))) return elements;
  const byId = new Map(elements.map((el) => [el.id, el]));
  return elements.map((el) => (isLinear(el) ? route(el, byId) : el));
}
