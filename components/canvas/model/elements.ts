export type ShapeType = "rectangle" | "diamond" | "ellipse";
export type LinearType = "arrow" | "line";
export type Tool = "select" | "hand" | ShapeType | LinearType | "pen" | "text" | "eraser";

export type StrokeStyle = "solid" | "dashed" | "dotted";
export type FontFamily = "sans" | "mono";
export type TextAlign = "left" | "center" | "right";

export interface Point {
  x: number;
  y: number;
}

export interface Rect extends Point {
  w: number;
  h: number;
}

/** Pan offset in screen pixels plus zoom factor. */
export interface View extends Point {
  k: number;
}

/** Everything the style panel can change. Elements ignore the parts that do not apply to them. */
export interface ElementStyle {
  /** Name of a theme color, or a hex color. */
  stroke: string;
  /** The same, or NO_FILL. */
  fill: string;
  strokeWidth: number;
  strokeStyle: StrokeStyle;
  /** Percent, 10–100. */
  opacity: number;
  fontFamily: FontFamily;
  fontSize: number;
  textAlign: TextAlign;
}

interface BaseElement extends ElementStyle {
  id: string;
  /** Content of a text element, or the label of a shape or arrow. */
  text: string;
}

export interface ShapeElement extends BaseElement, Rect {
  type: ShapeType;
}

export interface TextElement extends BaseElement, Point {
  type: "text";
}

export interface PenElement extends BaseElement {
  type: "pen";
  points: Point[];
}

/** Ties one end of an arrow to another element, so the arrow follows it. */
export interface Binding {
  id: string;
  /** Where the arrow's line crosses the target: 0 is through its center, ±1 along its very edge. */
  focus: number;
}

export interface LinearElement extends BaseElement {
  type: LinearType;
  points: [Point, Point];
  start: Binding | null;
  end: Binding | null;
}

export type CanvasElement = ShapeElement | TextElement | PenElement | LinearElement;

export function isShapeType(type: string): type is ShapeType {
  return type === "rectangle" || type === "diamond" || type === "ellipse";
}

export function isLinearType(type: string): type is LinearType {
  return type === "arrow" || type === "line";
}

export function isShape(el: CanvasElement): el is ShapeElement {
  return isShapeType(el.type);
}

export function isLinear(el: CanvasElement): el is LinearElement {
  return isLinearType(el.type);
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
