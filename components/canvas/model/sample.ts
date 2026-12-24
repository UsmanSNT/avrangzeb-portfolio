import type { CanvasElement, ShapeType } from "./elements";
import { createLinear, createShape } from "./operations";
import { DEFAULT_STYLE, type ThemeColor } from "./palette";

const NODE = { w: 180, h: 88 };
const STEP = 340;
const NODE_LOOKS: { type: ShapeType; color: ThemeColor }[] = [
  { type: "rectangle", color: "blue" },
  { type: "rectangle", color: "green" },
  { type: "ellipse", color: "violet" },
];

export interface SampleLabels {
  nodes: readonly [string, string, string];
  links: readonly [string, string];
}

/** A small architecture diagram: three services joined by labeled, attached arrows. */
export function createSample({ nodes, links }: SampleLabels): CanvasElement[] {
  const shapes = nodes.map((text, i) => {
    const { type, color } = NODE_LOOKS[i];
    return { ...createShape(type, { x: i * STEP, y: 0 }, { ...DEFAULT_STYLE, stroke: color, fill: color }), ...NODE, text };
  });
  const arrows = links.map((text, i) => ({
    ...createLinear("arrow", { x: 0, y: 0 }, { ...DEFAULT_STYLE, fontSize: 16 }),
    start: { id: shapes[i].id, focus: 0 },
    end: { id: shapes[i + 1].id, focus: 0 },
    text,
  }));
  return [...shapes, ...arrows];
}
