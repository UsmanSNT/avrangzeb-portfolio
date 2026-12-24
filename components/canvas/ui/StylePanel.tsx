import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Copy,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { MouseEvent } from "react";
import { canvasCopy } from "@/content/canvas/copy";
import type { Editor } from "../hooks/useEditor";
import {
  isLinear,
  isShape,
  isShapeType,
  type CanvasElement,
  type ElementStyle,
  type StrokeStyle,
  type TextAlign,
} from "../model/elements";
import type { LayerMove } from "../model/operations";
import { FILL_COLORS, FONT_SIZES, FONT_STACKS, STROKE_COLORS, STROKE_WIDTHS } from "../model/palette";
import { focusRing, surface } from "./controls";
import { ColorField, Field, Segment, Segments } from "./fields";
import { useShortcutLabels } from "./shortcutLabels";

const copy = canvasCopy.style;
const ICON = "h-4 w-4";

const LINE_DASHES: Record<StrokeStyle, string | undefined> = { solid: undefined, dashed: "3 3.5", dotted: "0.01 4" };
const ALIGN_ICONS: Record<TextAlign, LucideIcon> = { left: AlignLeft, center: AlignCenter, right: AlignRight };
const LAYER_BUTTONS: { move: LayerMove; icon: LucideIcon; combo: string }[] = [
  { move: "back", icon: ArrowDownToLine, combo: "mod+shift+[" },
  { move: "backward", icon: ArrowDown, combo: "mod+[" },
  { move: "forward", icon: ArrowUp, combo: "mod+]" },
  { move: "front", icon: ArrowUpToLine, combo: "mod+shift+]" },
];

/** Keeps a text field that is being typed in focused. Only the slider needs the press for itself. */
function keepTyping(event: MouseEvent) {
  if (!(event.target instanceof HTMLInputElement && event.target.type === "range")) event.preventDefault();
}

/** The value all elements share, or undefined when they differ. */
function shared<K extends keyof ElementStyle>(elements: CanvasElement[], key: K): ElementStyle[K] | undefined {
  const [first, ...rest] = elements;
  return rest.every((el) => el[key] === first[key]) ? first[key] : undefined;
}

function LineIcon({ width = 2, dashes }: { width?: number; dashes?: string }) {
  return (
    <svg viewBox="0 0 20 16" className="h-4 w-5" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
      <path d="M2 8h16" strokeWidth={width} strokeDasharray={dashes} />
    </svg>
  );
}

/** Whether there is anything to style: a selection, or a tool that is about to draw something. */
export function isStylable({ editing, selected, tool }: Editor): boolean {
  return editing !== null || selected.length > 0 || !(tool === "select" || tool === "hand" || tool === "eraser");
}

/** Style of the selection, or of whatever is drawn next. Shows only the options that have an effect. */
export function StylePanel({ editor }: { editor: Editor }) {
  const { editing, selected, tool, style, applyStyle, arrange, duplicate, remove } = editor;
  const { labelOf } = useShortcutLabels();

  const targets = editing ? [editing.draft] : selected;
  const isDrawing = targets.length === 0;
  const shapes = targets.filter(isShape);
  const outlined = targets.filter((el) => el.type !== "text");
  const written = targets.filter((el) => el.text || editing);
  const alignable = written.filter((el) => !isLinear(el));

  const valueOf = <K extends keyof ElementStyle>(key: K, elements: CanvasElement[]) =>
    elements.length > 0 ? shared(elements, key) : style[key];

  const width = valueOf("strokeWidth", outlined);
  const line = valueOf("strokeStyle", outlined);
  const size = valueOf("fontSize", written);
  const font = valueOf("fontFamily", written);
  const align = valueOf("textAlign", alignable);
  const opacity = valueOf("opacity", targets);

  return (
    <div
      role="group"
      aria-label={copy.title}
      onMouseDown={keepTyping}
      className={`max-h-full w-full space-y-3.5 overflow-y-auto p-3 md:w-64 ${surface}`}
    >
      <ColorField
        label={copy.stroke}
        colors={STROKE_COLORS}
        value={valueOf("stroke", targets)}
        onChange={(stroke) => applyStyle({ stroke })}
      />
      {(isDrawing ? isShapeType(tool) : shapes.length > 0) && (
        <ColorField
          label={copy.fill}
          colors={FILL_COLORS}
          value={valueOf("fill", shapes)}
          tinted
          onChange={(fill) => applyStyle({ fill })}
        />
      )}

      {(isDrawing ? tool !== "text" : outlined.length > 0) && (
        <div className="grid grid-cols-2 gap-3">
          <Field label={copy.width}>
            <Segments>
              {STROKE_WIDTHS.map((value) => (
                <Segment
                  key={value}
                  label={`${copy.width}: ${value}`}
                  active={width === value}
                  onClick={() => applyStyle({ strokeWidth: value })}
                >
                  <LineIcon width={value * 0.8} />
                </Segment>
              ))}
            </Segments>
          </Field>
          <Field label={copy.line}>
            <Segments>
              {(["solid", "dashed", "dotted"] as const).map((value) => (
                <Segment
                  key={value}
                  label={copy.lines[value]}
                  active={line === value}
                  onClick={() => applyStyle({ strokeStyle: value })}
                >
                  <LineIcon dashes={LINE_DASHES[value]} />
                </Segment>
              ))}
            </Segments>
          </Field>
        </div>
      )}

      {(isDrawing ? tool === "text" : written.length > 0) && (
        <div className="grid grid-cols-[2fr_1fr] gap-3">
          <Field label={copy.size}>
            <Segments>
              {FONT_SIZES.map(({ label, value }) => (
                <Segment
                  key={value}
                  label={`${copy.size}: ${label}`}
                  active={size === value}
                  onClick={() => applyStyle({ fontSize: value })}
                >
                  {label}
                </Segment>
              ))}
            </Segments>
          </Field>
          <Field label={copy.font}>
            <Segments>
              {(["sans", "mono"] as const).map((value) => (
                <Segment
                  key={value}
                  label={copy.fonts[value]}
                  active={font === value}
                  onClick={() => applyStyle({ fontFamily: value })}
                  style={{ fontFamily: FONT_STACKS[value] }}
                >
                  {value === "sans" ? "Aa" : "</>"}
                </Segment>
              ))}
            </Segments>
          </Field>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {alignable.length > 0 && (
          <Field label={copy.align}>
            <Segments>
              {(["left", "center", "right"] as const).map((value) => {
                const Icon = ALIGN_ICONS[value];
                return (
                  <Segment
                    key={value}
                    label={copy.aligns[value]}
                    active={align === value}
                    onClick={() => applyStyle({ textAlign: value })}
                  >
                    <Icon className={ICON} aria-hidden />
                  </Segment>
                );
              })}
            </Segments>
          </Field>
        )}
        <Field label={copy.opacity} value={opacity === undefined ? undefined : `${opacity}%`} className="last:odd:col-span-2">
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={opacity ?? 100}
            aria-label={copy.opacity}
            onChange={(event) => applyStyle({ opacity: Number(event.target.value) })}
            // Hands the arrow keys back to the board.
            onPointerUp={(event) => event.currentTarget.blur()}
            className={`block h-8 w-full cursor-pointer accent-accent-cyan ${focusRing}`}
          />
        </Field>
      </div>

      {selected.length > 0 && !editing && (
        <div className="grid grid-cols-[2fr_1fr] gap-3">
          <Field label={copy.layers}>
            <Segments>
              {LAYER_BUTTONS.map(({ move, icon: Icon, combo }) => (
                <Segment key={move} label={copy.layerMoves[move]} shortcut={labelOf(combo)} onClick={() => arrange(move)}>
                  <Icon className={ICON} aria-hidden />
                </Segment>
              ))}
            </Segments>
          </Field>
          <Field label={copy.actions}>
            <Segments>
              <Segment label={canvasCopy.actions.duplicate} shortcut={labelOf("mod+d")} onClick={duplicate}>
                <Copy className={ICON} aria-hidden />
              </Segment>
              <Segment label={canvasCopy.actions.delete} shortcut="Del" onClick={remove} className="hover:text-red-text">
                <Trash2 className={ICON} aria-hidden />
              </Segment>
            </Segments>
          </Field>
        </div>
      )}
    </div>
  );
}
