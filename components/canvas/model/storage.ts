import { isLinearType, isShapeType, type Binding, type CanvasElement, type ElementStyle, type Point } from "./elements";
import { clamp } from "./geometry";
import { DEFAULT_STYLE, FILL_COLORS, STROKE_COLORS } from "./palette";

export const STORAGE_KEY = "portfolio-canvas-v1";
const CLIPBOARD_KIND = "avrangzeb/canvas";
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

type Raw = Record<string, unknown>;

const isRaw = (value: unknown): value is Raw => typeof value === "object" && value !== null;

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

const numberIn = (value: unknown, min: number, max: number, fallback: number): number =>
  isNumber(value) ? clamp(value, min, max) : fallback;

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;

const color = (value: unknown, names: readonly string[], fallback: string): string =>
  typeof value === "string" && (names.includes(value) || HEX_COLOR.test(value)) ? value : fallback;

function parseStyle(raw: Raw): ElementStyle {
  return {
    stroke: color(raw.stroke, STROKE_COLORS, DEFAULT_STYLE.stroke),
    fill: color(raw.fill, FILL_COLORS, DEFAULT_STYLE.fill),
    strokeWidth: numberIn(raw.strokeWidth, 1, 24, DEFAULT_STYLE.strokeWidth),
    strokeStyle: oneOf(raw.strokeStyle, ["solid", "dashed", "dotted"], DEFAULT_STYLE.strokeStyle),
    opacity: numberIn(raw.opacity, 10, 100, DEFAULT_STYLE.opacity),
    fontFamily: oneOf(raw.fontFamily, ["sans", "mono"], DEFAULT_STYLE.fontFamily),
    fontSize: numberIn(raw.fontSize, 8, 200, DEFAULT_STYLE.fontSize),
    textAlign: oneOf(raw.textAlign, ["left", "center", "right"], raw.type === "text" ? "left" : "center"),
  };
}

function parsePoints(value: unknown): Point[] {
  if (!Array.isArray(value)) return [];
  return value.filter((p) => isRaw(p) && isNumber(p.x) && isNumber(p.y)).map(({ x, y }) => ({ x, y }));
}

function parseBinding(value: unknown): Binding | null {
  if (!isRaw(value) || typeof value.id !== "string") return null;
  return { id: value.id, focus: numberIn(value.focus, -1, 1, 0) };
}

function parseElement(raw: unknown): CanvasElement | null {
  if (!isRaw(raw) || typeof raw.id !== "string" || typeof raw.type !== "string") return null;
  const base = { ...parseStyle(raw), id: raw.id, text: typeof raw.text === "string" ? raw.text : "" };
  const { type, x, y, w, h } = raw;

  if (type === "pen" || isLinearType(type)) {
    const points = parsePoints(raw.points);
    if (type === "pen") return points.length > 0 ? { ...base, type, points } : null;
    if (points.length !== 2) return null;
    return { ...base, type, points: [points[0], points[1]], start: parseBinding(raw.start), end: parseBinding(raw.end) };
  }
  if (!isNumber(x) || !isNumber(y)) return null;
  if (type === "text") return base.text ? { ...base, type, x, y } : null;
  if (isShapeType(type) && isNumber(w) && isNumber(h) && w > 0 && h > 0) return { ...base, type, x, y, w, h };
  return null;
}

/** Reads elements from storage or the clipboard. Anything malformed is dropped instead of breaking the board. */
function parseElements(raw: unknown): CanvasElement[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, CanvasElement>();
  for (const item of raw) {
    const el = parseElement(item);
    if (el) byId.set(el.id, el);
  }
  return [...byId.values()];
}

function parseJson(text: string | null): unknown {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function loadElements(): CanvasElement[] {
  try {
    return parseElements(parseJson(window.localStorage.getItem(STORAGE_KEY)));
  } catch {
    return []; // Storage can be blocked entirely, e.g. by strict privacy settings.
  }
}

/** Returns false when the browser refuses to store the drawing (full or blocked storage). */
export function saveElements(elements: CanvasElement[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(elements));
    return true;
  } catch {
    return false;
  }
}

export function toClipboard(elements: CanvasElement[]): string {
  return JSON.stringify({ kind: CLIPBOARD_KIND, elements });
}

/** Elements copied from a board, or null when the clipboard holds something else. */
export function fromClipboard(text: string): CanvasElement[] | null {
  const data = parseJson(text);
  return isRaw(data) && data.kind === CLIPBOARD_KIND ? parseElements(data.elements) : null;
}
