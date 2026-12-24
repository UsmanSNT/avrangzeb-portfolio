import type { ArrowEnd } from "./binding";
import { isLinear, isShape, type CanvasElement, type LinearElement, type Point, type ShapeElement, type TextElement } from "./elements";
import {
  boundsOf,
  boundsOfAll,
  centerOf,
  distance,
  growRect,
  hitTest,
  insideRect,
  isSolid,
  pickAt,
} from "./geometry";
import { handleAt, type HandleId } from "./resize";
import { placeText, textBounds } from "./text";

// Distances in screen pixels, so they feel the same at every zoom level.
export const SELECTION_PADDING = 7;
export const HIT_REACH = 6;
const HANDLE_REACH = 8;
const END_REACH = 10;

/** A label can be opened this far from the middle of its shape. Elsewhere in a large container, new text goes. */
const LABEL_AREA = { w: 200, h: 120 };

export type TextHost = ShapeElement | TextElement | LinearElement;

export type Probe =
  | { kind: "handle"; el: ShapeElement | TextElement; handle: HandleId }
  | { kind: "end"; el: LinearElement; end: ArrowEnd }
  | { kind: "element"; el: CanvasElement }
  | { kind: "selection" }
  | { kind: "empty" };

/**
 * What the select tool would act on at `p`. `px` is the size of a screen pixel in board units, and
 * `scale` widens the reach for fingers.
 */
export function probe(elements: CanvasElement[], selected: CanvasElement[], p: Point, px: number, scale: number): Probe {
  const only = selected.length === 1 ? selected[0] : null;
  if (only && isSolid(only)) {
    const frame = growRect(boundsOf(only), SELECTION_PADDING * px);
    const handle = handleAt(frame, p, HANDLE_REACH * scale * px, only.type === "text");
    if (handle) return { kind: "handle", el: only, handle };
  }
  if (only && isLinear(only)) {
    const end = only.points.findIndex((point) => distance(point, p) <= END_REACH * scale * px);
    if (end !== -1) return { kind: "end", el: only, end: end === 0 ? "start" : "end" };
  }
  const reach = HIT_REACH * scale * px;
  if (elements.some((el) => hitTest(el, p, reach))) return { kind: "element", el: pickAt(elements, p, reach)! };
  // Once selected, a hollow shape or a group can be grabbed anywhere inside.
  const grabArea = selected.length > 1 ? boundsOfAll(selected) : only && isSolid(only) ? boundsOf(only) : null;
  return { kind: grabArea && insideRect(p, grabArea) ? "selection" : "empty" };
}

/** The element whose text is edited at `p`, or undefined where a new text would start. */
export function textHostAt(elements: CanvasElement[], p: Point, reach: number): TextHost | undefined {
  const hosts = elements.filter((el) => el.type !== "pen");
  const host = pickAt(hosts, p, reach) as TextHost | undefined;
  if (!host || !isShape(host)) return host;

  const center = centerOf(host);
  const area = { x: center.x - LABEL_AREA.w / 2, y: center.y - LABEL_AREA.h / 2, ...LABEL_AREA };
  const onLabel = host.text !== "" && insideRect(p, growRect(textBounds(placeText(host)), reach));
  return onLabel || insideRect(p, area) ? host : undefined;
}
