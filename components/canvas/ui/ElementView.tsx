import { memo } from "react";
import {
  isLinear,
  isShape,
  type CanvasElement,
  type LinearElement,
  type Point,
  type ShapeElement,
  type StrokeStyle,
} from "../model/elements";
import { LABEL_GAP, headLength } from "../model/connector";
import { clipSegment, distance, growRect } from "../model/geometry";
import { FONT_STACKS, resolveColor, resolveFill } from "../model/palette";
import { ALIGN_SHIFT, LINE_HEIGHT, baselineOffset, placeText, textBounds } from "../model/text";

const CORNER_RADIUS = 12;
const ANCHORS = { left: "start", center: "middle", right: "end" } as const;

function dashes(style: StrokeStyle, width: number): string | undefined {
  if (style === "dashed") return `${width * 2 + 5} ${width * 2 + 4}`;
  // Zero-length dashes with round caps are dots.
  return style === "dotted" ? `0.01 ${width * 2 + 2}` : undefined;
}

function strokeOf(el: CanvasElement) {
  return {
    stroke: resolveColor(el.stroke),
    strokeWidth: el.strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeDasharray: dashes(el.strokeStyle, el.strokeWidth),
  };
}

/** The bare geometry of a shape. Also used to highlight it, so styling is left to the caller. */
export function ShapeOutline({ el, ...svg }: { el: ShapeElement } & React.SVGProps<SVGElement>) {
  const { x, y, w, h } = el;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const props = svg as object;
  if (el.type === "ellipse") return <ellipse cx={cx} cy={cy} rx={w / 2} ry={h / 2} {...props} />;
  if (el.type === "diamond") return <path d={`M${cx} ${y}L${x + w} ${cy}L${cx} ${y + h}L${x} ${cy}Z`} {...props} />;
  return <rect x={x} y={y} width={w} height={h} rx={Math.min(CORNER_RADIUS, w / 4, h / 4)} {...props} />;
}

function TextLines({ el }: { el: CanvasElement }) {
  const { lines, box, align } = placeText(el);
  const x = box.x + box.w * ALIGN_SHIFT[align];
  const firstBaseline = box.y + baselineOffset(el);
  return (
    <text
      fill={resolveColor(el.stroke)}
      fontSize={el.fontSize}
      fontFamily={FONT_STACKS[el.fontFamily]}
      textAnchor={ANCHORS[align]}
      style={{ whiteSpace: "pre" }}
    >
      {lines.map((line, i) => (
        <tspan key={i} x={x} y={firstBaseline + i * el.fontSize * LINE_HEIGHT}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function Connector({ el }: { el: LinearElement }) {
  const [start, tip] = el.points;
  const length = distance(start, tip);
  if (length === 0) return null;

  const u = { x: (tip.x - start.x) / length, y: (tip.y - start.y) / length };
  const at = (along: number, aside = 0): Point => ({
    x: start.x + u.x * along - u.y * aside,
    y: start.y + u.y * along + u.x * aside,
  });

  const head = headLength(el);
  // The line stops inside the head, so its round cap does not blunt the tip.
  const lineEnd = length - head * 0.8;
  const label = el.text ? clipSegment(start, at(lineEnd), growRect(textBounds(placeText(el)), LABEL_GAP)) : null;
  const pieces = label
    ? [
        [0, label[0] * lineEnd],
        [label[1] * lineEnd, lineEnd],
      ].filter(([from, to]) => to > from)
    : [[0, lineEnd]];

  const stroke = strokeOf(el);
  const [left, right] = [at(length - head, -head * 0.42), at(length - head, head * 0.42)];
  return (
    <>
      {pieces.map(([from, to]) => {
        const [a, b] = [at(from), at(to)];
        return <path key={from} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} fill="none" {...stroke} />;
      })}
      {head > 0 && (
        <path
          d={`M${tip.x} ${tip.y}L${left.x} ${left.y}L${right.x} ${right.y}Z`}
          fill={stroke.stroke}
          stroke={stroke.stroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      )}
    </>
  );
}

/** Smooths freehand points with quadratic curves through the middles of their segments. */
function penPath(points: Point[]): string {
  const [first] = points;
  const last = points[points.length - 1];
  if (points.length === 1) return `M${first.x} ${first.y}h0.01`;
  let d = `M${first.x} ${first.y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const next = points[i + 1];
    d += `Q${points[i].x} ${points[i].y} ${(points[i].x + next.x) / 2} ${(points[i].y + next.y) / 2}`;
  }
  return `${d}L${last.x} ${last.y}`;
}

interface ElementViewProps {
  element: CanvasElement;
  /** Leaves the text out while it is being typed in the inline editor. */
  hideText?: boolean;
}

function ElementViewBase({ element: el, hideText = false }: ElementViewProps) {
  return (
    <g opacity={el.opacity / 100}>
      {isShape(el) && <ShapeOutline el={el} {...strokeOf(el)} fill={resolveFill(el.fill)} />}
      {isLinear(el) && <Connector el={el} />}
      {el.type === "pen" && <path d={penPath(el.points)} fill="none" {...strokeOf(el)} />}
      {el.text && !hideText && <TextLines el={el} />}
    </g>
  );
}

/** Draws one element. Memoized because a drag re-renders the board on every pointer move. */
export const ElementView = memo(ElementViewBase);
