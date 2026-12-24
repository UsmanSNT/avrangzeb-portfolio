import {
  isLinear,
  isShapeType,
  newId,
  type Binding,
  type CanvasElement,
  type ElementStyle,
  type LinearElement,
  type LinearType,
  type PenElement,
  type Point,
  type ShapeElement,
  type ShapeType,
  type TextElement,
} from "./elements";
import { boundsOf, boundsOfAll, distance, hitTest, rectsOverlap } from "./geometry";
import { NO_FILL } from "./palette";
import { refit } from "./text";

export type LayerMove = "back" | "backward" | "forward" | "front";
type Ids = ReadonlySet<string>;

// ── Creating ───────────────────────────────────────────────────────────────

export function createShape(type: ShapeType, p: Point, style: ElementStyle): ShapeElement {
  return { ...style, id: newId(), type, x: p.x, y: p.y, w: 0, h: 0, text: "" };
}

export function createText(p: Point, style: ElementStyle, text = ""): TextElement {
  return { ...style, id: newId(), type: "text", x: p.x, y: p.y, text, fill: NO_FILL, textAlign: "left" };
}

export function createPen(p: Point, style: ElementStyle): PenElement {
  return { ...style, id: newId(), type: "pen", points: [p], text: "", fill: NO_FILL };
}

export function createLinear(type: LinearType, p: Point, style: ElementStyle): LinearElement {
  return { ...style, id: newId(), type, points: [p, p], start: null, end: null, text: "", fill: NO_FILL };
}

// ── Changing ───────────────────────────────────────────────────────────────

export function replaceElement(elements: CanvasElement[], next: CanvasElement): CanvasElement[] {
  return elements.map((el) => (el.id === next.id ? next : el));
}

export function restyle(el: CanvasElement, patch: Partial<ElementStyle>): CanvasElement {
  // Only shapes have a fill; keeping others at "none" means it never surprises after a multi-select.
  const applicable = isShapeType(el.type) ? patch : { ...patch, fill: el.fill };
  return refit(el, { ...el, ...applicable });
}

export function translate(el: CanvasElement, dx: number, dy: number): CanvasElement {
  const shift = (p: Point): Point => ({ x: p.x + dx, y: p.y + dy });
  if (isLinear(el)) return { ...el, points: [shift(el.points[0]), shift(el.points[1])] };
  if (el.type === "pen") return { ...el, points: el.points.map(shift) };
  return { ...el, ...shift(el) };
}

/** Moves the selection. An arrow dragged away on its own lets go of its shapes; one moved with them stays attached. */
export function moveElements(elements: CanvasElement[], ids: Ids, dx: number, dy: number): CanvasElement[] {
  return elements.map((el) => {
    if (!ids.has(el.id)) return el;
    const moved = translate(el, dx, dy);
    if (!isLinear(moved) || [moved.start, moved.end].some((binding) => binding && ids.has(binding.id))) return moved;
    return { ...moved, start: null, end: null };
  });
}

/** Removes everything that an eraser of the given reach touches on its way. */
export function eraseAlong(elements: CanvasElement[], from: Point, to: Point, reach: number): CanvasElement[] {
  const steps = Math.max(1, Math.ceil(distance(from, to) / reach));
  const trail = Array.from({ length: steps }, (_, i) => {
    const t = (i + 1) / steps;
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
  });
  return elements.filter((el) => !trail.some((p) => hitTest(el, p, reach)));
}

/** Copies with fresh ids. Arrows stay attached to targets that were copied along with them. */
export function cloneElements(elements: CanvasElement[], dx: number, dy: number): CanvasElement[] {
  const ids = new Map(elements.map((el) => [el.id, newId()]));
  const rebind = (binding: Binding | null): Binding | null =>
    binding && ids.has(binding.id) ? { ...binding, id: ids.get(binding.id)! } : null;
  return elements.map((el) => {
    const copy = { ...translate(el, dx, dy), id: ids.get(el.id)! };
    return isLinear(copy) ? { ...copy, start: rebind(copy.start), end: rebind(copy.end) } : copy;
  });
}

/** Changes the stacking order. Single steps jump past the next overlapping element, so each one is visible. */
export function reorder(elements: CanvasElement[], ids: Ids, move: LayerMove): CanvasElement[] {
  const moving = elements.filter((el) => ids.has(el.id));
  const rest = elements.filter((el) => !ids.has(el.id));
  const area = boundsOfAll(moving);
  if (!area || rest.length === 0) return elements;

  if (move === "front") return [...rest, ...moving];
  if (move === "back") return [...moving, ...rest];

  const overlaps = (el: CanvasElement) => rectsOverlap(boundsOf(el), area);
  const below = (anchor: CanvasElement) => elements.slice(0, elements.indexOf(anchor)).filter((el) => !ids.has(el.id)).length;
  let at: number;
  if (move === "forward") {
    const from = below(moving[moving.length - 1]);
    const next = rest.findIndex((el, i) => i >= from && overlaps(el));
    if (next === -1) return elements;
    at = next + 1;
  } else {
    at = rest.slice(0, below(moving[0])).findLastIndex(overlaps);
    if (at === -1) return elements;
  }
  return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
}
