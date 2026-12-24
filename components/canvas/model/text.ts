import { labelCenter } from "./connector";
import {
  isLinear,
  isShape,
  type CanvasElement,
  type ElementStyle,
  type Rect,
  type ShapeElement,
  type ShapeType,
  type TextAlign,
} from "./elements";
import { FONT_STACKS } from "./palette";

export const LINE_HEIGHT = 1.25;

/** Share of the spare width that sits to the left of an aligned line. */
export const ALIGN_SHIFT: Record<TextAlign, number> = { left: 0, center: 0.5, right: 1 };

/** Share of a shape's box a centered label can fill without crossing the outline. */
const LABEL_AREA: Record<ShapeType, number> = { rectangle: 1, ellipse: Math.SQRT1_2, diamond: 0.5 };
const LABEL_PADDING_X = 12;
const LABEL_PADDING_Y = 6;
/** Shapes widen to keep whole words together up to this width; longer words are split. */
const LONGEST_WORD = 320;
const WIDTH_CACHE_LIMIT = 5000;

type Font = Pick<ElementStyle, "fontSize" | "fontFamily">;

interface TextBlock {
  lines: string[];
  /** Width of the longest line. */
  width: number;
  height: number;
}

export interface PlacedText extends TextBlock {
  align: TextAlign;
  /** The box the lines are aligned in, in world units. */
  box: Rect;
}

let context: CanvasRenderingContext2D | null = null;
const widths = new Map<string, number>();

function measure(text: string, font: Font): TextMetrics {
  context ??= document.createElement("canvas").getContext("2d")!;
  context.font = `${font.fontSize}px ${FONT_STACKS[font.fontFamily]}`;
  return context.measureText(text);
}

function lineWidth(line: string, font: Font): number {
  const key = `${font.fontSize}/${font.fontFamily}/${line}`;
  let width = widths.get(key);
  if (width === undefined) {
    if (widths.size > WIDTH_CACHE_LIMIT) widths.clear();
    width = measure(line, font).width;
    widths.set(key, width);
  }
  return width;
}

/** Distance from the top of a line to its baseline, placed the way browsers place it in a textarea. */
export function baselineOffset(font: Font): number {
  const { fontBoundingBoxAscent, fontBoundingBoxDescent } = measure("x", font);
  const ascent = Math.round(fontBoundingBoxAscent);
  const spare = font.fontSize * LINE_HEIGHT - ascent - Math.round(fontBoundingBoxDescent);
  return ascent + Math.floor(spare / 2);
}

function wrapLine(line: string, font: Font, maxWidth: number): string[] {
  const fits = (text: string) => lineWidth(text.trimEnd(), font) <= maxWidth;
  if (fits(line)) return [line];

  const rows: string[] = [];
  let row = "";
  for (const word of line.match(/\S+\s*|\s+/g) ?? []) {
    if (row && !fits(row + word)) {
      rows.push(row.trimEnd());
      row = "";
    }
    // Only a word that is wider than the whole box is split between characters.
    let rest = Array.from(word);
    while (rest.length > 1 && !fits(rest.join(""))) {
      let count = 1;
      while (count < rest.length && fits(rest.slice(0, count + 1).join(""))) count += 1;
      rows.push(rest.slice(0, count).join(""));
      rest = rest.slice(count);
    }
    row += rest.join("");
  }
  rows.push(row.trimEnd());
  return rows;
}

export function layoutText(text: string, font: Font, maxWidth = Infinity): TextBlock {
  const lines = text.split("\n").flatMap((line) => wrapLine(line, font, maxWidth));
  return {
    lines,
    width: Math.max(...lines.map((line) => lineWidth(line, font))),
    height: lines.length * font.fontSize * LINE_HEIGHT,
  };
}

function labelWidth(type: ShapeType, shapeWidth: number): number {
  return Math.max((shapeWidth - LABEL_PADDING_X * 2) * LABEL_AREA[type], 1);
}

/** Where an element's text goes: inside a shape, on an arrow, or at a text's own position. */
export function placeText(el: CanvasElement): PlacedText {
  if (isShape(el)) {
    const w = labelWidth(el.type, el.w);
    const block = layoutText(el.text, el, w);
    const box = { x: el.x + (el.w - w) / 2, y: el.y + (el.h - block.height) / 2, w, h: block.height };
    return { ...block, align: el.textAlign, box };
  }

  const block = layoutText(el.text, el);
  const { width: w, height: h } = block;
  if (isLinear(el)) {
    const center = labelCenter(el, w, h);
    return { ...block, align: "center", box: { x: center.x - w / 2, y: center.y - h / 2, w, h } };
  }
  const { x, y } = el.type === "text" ? el : el.points[0];
  return { ...block, align: el.textAlign, box: { x, y, w, h } };
}

/** The area the glyphs actually cover, which can be narrower than the box they are aligned in. */
export function textBounds({ box, width, align }: PlacedText): Rect {
  return { ...box, x: box.x + (box.w - width) * ALIGN_SHIFT[align], w: width };
}

/** The smallest size at which a shape still holds its label, given the width it is about to get. */
export function labelMinSize(el: ShapeElement, width: number): { w: number; h: number } {
  if (!el.text) return { w: 0, h: 0 };
  const area = LABEL_AREA[el.type];
  const longestWord = layoutText(el.text.replace(/\s+/g, "\n"), el).width;
  const w = Math.ceil(Math.min(longestWord, LONGEST_WORD) / area) + LABEL_PADDING_X * 2;
  const { height } = layoutText(el.text, el, labelWidth(el.type, Math.max(width, w)));
  return { w, h: Math.ceil(height / area) + LABEL_PADDING_Y * 2 };
}

/**
 * Settles an element after its text or font changed: shapes grow around their center until the
 * label fits, free text keeps the edge it is aligned to.
 */
export function refit(before: CanvasElement, after: CanvasElement): CanvasElement {
  if (isShape(after)) {
    const min = labelMinSize(after, after.w);
    const w = Math.max(after.w, min.w);
    const h = Math.max(after.h, min.h);
    if (w === after.w && h === after.h) return after;
    return { ...after, x: after.x - (w - after.w) / 2, y: after.y - (h - after.h) / 2, w, h };
  }
  if (after.type === "text") {
    const spare = placeText(before).width - placeText(after).width;
    return { ...after, x: after.x + spare * ALIGN_SHIFT[after.textAlign] };
  }
  return after;
}
