import { useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { bindTargetAt, placeEnd, type ArrowEnd } from "../model/binding";
import {
  isLinearType,
  isShapeType,
  type CanvasElement,
  type LinearElement,
  type PenElement,
  type Point,
  type Rect,
  type ShapeElement,
  type TextElement,
  type View,
} from "../model/elements";
import {
  boundsOfAll,
  centerOf,
  distance,
  isSolid,
  pickAt,
  rectFromPoints,
  simplifyPath,
  snapAngle,
  snapSquare,
  touchesRect,
} from "../model/geometry";
import {
  cloneElements,
  createLinear,
  createPen,
  createShape,
  eraseAlong,
  moveElements,
  replaceElement,
} from "../model/operations";
import { HIT_REACH, probe } from "../model/probe";
import { draggedEdges, handleCursor, resizeShape, resizeText, type HandleId } from "../model/resize";
import { NO_SNAP, snapBox, snapTargets, type Guide } from "../model/snapping";
import type { Editor } from "./useEditor";
import { clampZoom } from "./useViewport";

// Distances in screen pixels, so they feel the same at every zoom level.
const SNAP_REACH = 6;
const BIND_REACH = 10;
const CLICK_SLOP = 3;
const TOUCH_SCALE = 2;

const MIDDLE_PASTE_MS = 200;
const DOUBLE_TAP_MS = 350;
const DOUBLE_TAP_REACH = 24;

/** What a shape tool leaves behind after a plain click, in board units. */
const CLICK_SHAPE = { w: 160, h: 80 };
const BOTH_AXES = { x: true, y: true };

const ERASER_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20'><circle cx='10' cy='10' r='7' fill='#fff' fill-opacity='.75' stroke='#334155' stroke-width='1.5'/></svg>",
)}") 10 10, crosshair`;

type CanvasPointerEvent = ReactPointerEvent<SVGSVGElement>;

/** Drags that change the board keep the state from `before`, for undo and for cancelling with Escape. */
type Gesture =
  | { kind: "idle" }
  | { kind: "pan"; from: Point; view: View }
  | { kind: "pinch"; span: number; middle: Point; view: View }
  | { kind: "text"; at: Point }
  | { kind: "marquee"; from: Point; screen: Point; base: ReadonlySet<string>; moved: boolean }
  | { kind: "erase"; before: CanvasElement[]; last: Point }
  | { kind: "pen"; before: CanvasElement[]; draft: PenElement }
  | { kind: "shape"; before: CanvasElement[]; draft: ShapeElement; from: Point; screen: Point; targets: Rect[] }
  | { kind: "linear"; before: CanvasElement[]; draft: LinearElement; from: Point }
  | { kind: "end"; before: CanvasElement[]; origin: LinearElement; end: ArrowEnd }
  | {
      kind: "resize";
      before: CanvasElement[];
      origin: ShapeElement | TextElement;
      handle: HandleId;
      from: Point;
      targets: Rect[];
    }
  | {
      kind: "move";
      before: CanvasElement[];
      /** `before`, plus the copies when dragging with Alt. */
      base: CanvasElement[];
      ids: ReadonlySet<string>;
      from: Point;
      screen: Point;
      /** Bounds of the dragged shapes and texts, which is what aligns to other elements. */
      box: Rect | null;
      targets: Rect[];
      moved: boolean;
    };

const roundPoint = (p: Point): Point => ({ x: Math.round(p.x), y: Math.round(p.y) });
const clientPoint = (event: { clientX: number; clientY: number }): Point => ({ x: event.clientX, y: event.clientY });
const touchScale = (event: CanvasPointerEvent) => (event.pointerType === "touch" ? TOUCH_SCALE : 1);
/** Holding Ctrl or Cmd turns off everything that pulls the pointer somewhere. */
const isFree = (event: CanvasPointerEvent) => event.ctrlKey || event.metaKey;

function toggled(set: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
}

/** Turns pointer input on the canvas into edits. Works with mouse, pen and touch. */
export function useGestures(editor: Editor) {
  const { board, viewport, tool, selection, selected, select } = editor;
  const { view, setView, area, toLocal, toWorld } = viewport;

  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const lastTap = useRef<{ time: number; at: Point } | null>(null);
  const middleReleasedAt = useRef(-Infinity);
  const usesTouch = useRef(false);
  const hovering = useRef<Point | null>(null);

  const [marquee, setMarquee] = useState<Rect | null>(null);
  const [guides, setGuides] = useState<Guide[]>([]);
  /** Ids of the elements the arrow being drawn would attach to. */
  const [bindTargets, setBindTargets] = useState<string[]>([]);
  const [hoverCursor, setHoverCursor] = useState("default");
  const [dragCursor, setDragCursor] = useState<string | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);

  const clearOverlay = () => {
    setMarquee(null);
    setGuides([]);
    setBindTargets([]);
    setDragCursor(null);
  };

  // ── Helpers ──────────────────────────────────────────────────────────────

  const hitReach = (event: CanvasPointerEvent) => (HIT_REACH * touchScale(event)) / view.k;

  const alignTargets = (dragged: ReadonlySet<string>) => snapTargets(board.elements, dragged, area);

  /** Rounds a point to whole units, or aligns it with a nearby element. */
  const alignPoint = (p: Point, targets: Rect[], free: boolean, axes = BOTH_AXES): Point => {
    const rounded = roundPoint(p);
    const snap = free ? NO_SNAP : snapBox({ ...rounded, w: 0, h: 0 }, targets, SNAP_REACH / view.k, axes);
    setGuides(snap.guides);
    return { x: rounded.x + snap.dx, y: rounded.y + snap.dy };
  };

  const erase = (from: Point, to: Point, event: CanvasPointerEvent) => {
    const remaining = eraseAlong(board.elements, from, to, hitReach(event));
    if (remaining.length < board.elements.length) board.preview(remaining);
  };

  // ── Starting ─────────────────────────────────────────────────────────────

  const beginMove = (ids: ReadonlySet<string>, p: Point, screen: Point, copy: boolean): Gesture => {
    const before = board.elements;
    const originals = before.filter((el) => ids.has(el.id));
    const copies = copy ? cloneElements(originals, 0, 0) : [];
    const dragged = copy ? copies : originals;
    const draggedIds = new Set(dragged.map((el) => el.id));
    setDragCursor(copy ? "copy" : "move");
    return {
      kind: "move",
      before,
      base: [...before, ...copies],
      ids: draggedIds,
      from: p,
      screen,
      box: boundsOfAll(dragged.filter(isSolid)),
      targets: alignTargets(draggedIds),
      moved: false,
    };
  };

  const beginSelect = (event: CanvasPointerEvent, p: Point): Gesture => {
    const before = board.elements;
    const screen = clientPoint(event);
    const under = probe(before, selected, p, 1 / view.k, touchScale(event));
    switch (under.kind) {
      case "handle":
        setDragCursor(handleCursor(under.handle));
        return {
          kind: "resize",
          before,
          origin: under.el,
          handle: under.handle,
          from: p,
          targets: alignTargets(new Set([under.el.id])),
        };
      case "end":
        setDragCursor("crosshair");
        return { kind: "end", before, origin: under.el, end: under.end };
      case "selection":
        return beginMove(selection, p, screen, event.altKey);
      case "element": {
        const { id } = under.el;
        const next = event.shiftKey ? toggled(selection, id) : selection.has(id) ? selection : new Set([id]);
        select(next);
        return next.has(id) ? beginMove(next, p, screen, event.altKey) : { kind: "idle" };
      }
      default: {
        const base = event.shiftKey ? selection : new Set<string>();
        select(base);
        return { kind: "marquee", from: p, screen, base, moved: false };
      }
    }
  };

  const begin = (event: CanvasPointerEvent): Gesture => {
    const screen = clientPoint(event);
    const p = toWorld(screen);
    const before = board.elements;

    if (tool === "hand" || event.button === 1 || spaceHeld) {
      setDragCursor("grabbing");
      return { kind: "pan", from: screen, view };
    }
    if (tool === "select") return beginSelect(event, p);
    if (tool === "text") return { kind: "text", at: p };
    if (tool === "eraser") {
      erase(p, p, event);
      return { kind: "erase", before, last: p };
    }
    if (tool === "pen") {
      const draft = createPen(p, editor.style);
      board.preview([...before, draft]);
      return { kind: "pen", before, draft };
    }
    if (isLinearType(tool)) return { kind: "linear", before, draft: createLinear(tool, p, editor.style), from: p };
    if (isShapeType(tool)) {
      const targets = alignTargets(new Set());
      const from = alignPoint(p, targets, isFree(event));
      return { kind: "shape", before, draft: createShape(tool, from, editor.style), from, screen, targets };
    }
    return { kind: "idle" };
  };

  // ── Dragging ─────────────────────────────────────────────────────────────

  const drag = (g: Gesture, event: CanvasPointerEvent) => {
    const screen = clientPoint(event);
    const p = toWorld(screen);
    const free = isFree(event);
    const bindReach = free ? null : BIND_REACH / view.k;

    switch (g.kind) {
      case "pan":
        setView({ ...g.view, x: g.view.x + screen.x - g.from.x, y: g.view.y + screen.y - g.from.y });
        return;

      case "pinch": {
        const [a, b] = [...pointers.current.values()];
        if (!b) return;
        const middle = toLocal({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        const anchor = toWorld(g.middle, g.view);
        const k = clampZoom((g.view.k * distance(a, b)) / g.span);
        setView({ k, x: middle.x - anchor.x * k, y: middle.y - anchor.y * k });
        return;
      }

      case "marquee": {
        if (!g.moved && distance(screen, g.screen) < CLICK_SLOP) return;
        g.moved = true;
        const box = rectFromPoints(g.from, p);
        setMarquee(box);
        select([...g.base, ...board.elements.filter((el) => touchesRect(el, box)).map((el) => el.id)]);
        return;
      }

      case "move": {
        if (!g.moved) {
          if (distance(screen, g.screen) < CLICK_SLOP) return;
          g.moved = true;
          select(g.ids);
        }
        const d = roundPoint({ x: p.x - g.from.x, y: p.y - g.from.y });
        const snap =
          g.box && !free
            ? snapBox({ ...g.box, x: g.box.x + d.x, y: g.box.y + d.y }, g.targets, SNAP_REACH / view.k, BOTH_AXES)
            : NO_SNAP;
        setGuides(snap.guides);
        board.preview(moveElements(g.base, g.ids, d.x + snap.dx, d.y + snap.dy));
        return;
      }

      case "resize": {
        const d = { x: p.x - g.from.x, y: p.y - g.from.y };
        if (g.origin.type === "text") {
          board.preview(replaceElement(g.before, resizeText(g.origin, g.handle, d)));
          return;
        }
        const edges = draggedEdges(g.origin, g.handle, d);
        const corner = { x: edges.x ?? 0, y: edges.y ?? 0 };
        const axes = { x: edges.x !== null, y: edges.y !== null };
        // Aligning one side would break the proportions that Shift is meant to keep.
        const settled = alignPoint(corner, g.targets, free || event.shiftKey, axes);
        const shift = { x: d.x + settled.x - corner.x, y: d.y + settled.y - corner.y };
        board.preview(replaceElement(g.before, resizeShape(g.origin, g.handle, shift, event.shiftKey)));
        return;
      }

      case "end": {
        const fixed = g.origin.points[g.end === "start" ? 1 : 0];
        const to = event.shiftKey ? snapAngle(fixed, p) : roundPoint(p);
        const next = placeEnd(g.origin, g.end, to, g.before, bindReach);
        setBindTargets([next.start?.id, next.end?.id].filter((id) => id !== undefined));
        board.preview(replaceElement(g.before, next));
        return;
      }

      case "linear": {
        const to = event.shiftKey ? snapAngle(g.from, p) : roundPoint(p);
        const raw: LinearElement = { ...g.draft, points: [g.from, to], start: null, end: null };
        g.draft = placeEnd(placeEnd(raw, "start", g.from, g.before, bindReach), "end", to, g.before, bindReach);
        setBindTargets([g.draft.start?.id, g.draft.end?.id].filter((id) => id !== undefined));
        board.preview([...g.before, g.draft]);
        return;
      }

      case "shape": {
        const to = alignPoint(p, g.targets, free || event.shiftKey);
        g.draft = { ...g.draft, ...rectFromPoints(g.from, event.shiftKey ? snapSquare(g.from, to) : to) };
        board.preview([...g.before, g.draft]);
        return;
      }

      case "pen": {
        // Browsers bundle fast movement into one event; the bundled positions keep quick strokes smooth.
        const samples = event.nativeEvent.getCoalescedEvents?.() ?? [];
        const points = [...g.draft.points];
        for (const sample of samples.length > 0 ? samples : [event.nativeEvent]) {
          const point = toWorld(clientPoint(sample));
          if (distance(point, points[points.length - 1]) * view.k >= 1) points.push(point);
        }
        g.draft = { ...g.draft, points };
        board.preview([...g.before, g.draft]);
        return;
      }

      case "erase":
        erase(g.last, p, event);
        g.last = p;
    }
  };

  // ── Finishing ────────────────────────────────────────────────────────────

  /** A press without movement. Shift adds to the selection, unless the press itself has already done that. */
  const click = (event: CanvasPointerEvent, pressedElement: boolean) => {
    const target = pickAt(board.elements, toWorld(clientPoint(event)), hitReach(event));
    if (!event.shiftKey) select(target ? [target.id] : []);
    else if (target && !pressedElement) select(toggled(selection, target.id));
  };

  const finish = (g: Gesture, event: CanvasPointerEvent) => {
    switch (g.kind) {
      case "text":
        // Opened on release because phones only show the keyboard after a completed tap.
        editor.editTextAt(g.at, hitReach(event));
        return;

      case "marquee":
        if (!g.moved) click(event, false);
        return;

      case "move":
        if (g.moved) board.record(g.before);
        else click(event, true);
        return;

      case "shape": {
        const clicked = distance(clientPoint(event), g.screen) < CLICK_SLOP;
        const shape = clicked
          ? { ...g.draft, ...CLICK_SHAPE, x: g.from.x - CLICK_SHAPE.w / 2, y: g.from.y - CLICK_SHAPE.h / 2 }
          : g.draft;
        if (Math.min(shape.w, shape.h) * view.k < CLICK_SLOP) {
          board.preview(g.before);
          return;
        }
        board.preview([...g.before, shape]);
        board.record(g.before);
        editor.finishTool(shape);
        return;
      }

      case "linear":
        if (distance(...g.draft.points) * view.k < CLICK_SLOP * 2) {
          board.preview(g.before);
          return;
        }
        board.record(g.before);
        editor.finishTool(g.draft);
        return;

      case "pen":
        board.preview([...g.before, { ...g.draft, points: simplifyPath(g.draft.points, 0.4 / view.k) }]);
        board.record(g.before);
        return;

      case "end":
      case "resize":
      case "erase":
        board.record(g.before);
    }
  };

  /** Drops the current drag and puts the board back. Returns whether there was one. */
  const cancel = (): boolean => {
    const g = gesture.current;
    if (!g || g.kind === "idle") return false;
    if ("before" in g && board.elements !== g.before) board.preview(g.before);
    gesture.current = { kind: "idle" };
    clearOverlay();
    return true;
  };

  // ── Events ───────────────────────────────────────────────────────────────

  const handlePointerDown = (event: CanvasPointerEvent) => {
    if (event.button === 2) return;
    usesTouch.current = event.pointerType === "touch";
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, clientPoint(event));

    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (editor.editing) {
      gesture.current = { kind: "idle" }; // This press only ended the typing.
      return;
    }

    const [a, b, extra] = [...pointers.current.values()];
    if (extra) return;
    if (b) {
      cancel();
      const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      gesture.current = { kind: "pinch", span: Math.max(distance(a, b), 1), middle, view };
      return;
    }
    gesture.current = begin(event);
  };

  const handlePointerMove = (event: CanvasPointerEvent) => {
    if (pointers.current.has(event.pointerId)) pointers.current.set(event.pointerId, clientPoint(event));
    if (gesture.current) {
      drag(gesture.current, event);
      return;
    }
    if (event.pointerType === "touch") return;

    hovering.current = clientPoint(event);
    const p = toWorld(hovering.current);
    if (isLinearType(tool)) {
      const target = isFree(event) ? null : bindTargetAt(board.elements, p, BIND_REACH / view.k);
      setBindTargets((current) => (current[0] === target?.id && current.length <= 1 ? current : target ? [target.id] : []));
    } else if (tool === "select") {
      const under = probe(board.elements, selected, p, 1 / view.k, 1);
      setHoverCursor(under.kind === "handle" ? handleCursor(under.handle) : under.kind === "empty" ? "default" : "move");
    }
  };

  /** Taps are paired up here because not every touch browser sends dblclick. */
  const isDoubleTap = (event: CanvasPointerEvent): boolean => {
    if (event.pointerType !== "touch") return false;
    const tap = { time: event.timeStamp, at: clientPoint(event) };
    const last = lastTap.current;
    const isDouble =
      last !== null && tap.time - last.time < DOUBLE_TAP_MS && distance(tap.at, last.at) < DOUBLE_TAP_REACH;
    lastTap.current = isDouble ? null : tap;
    return isDouble;
  };

  const handlePointerUp = (event: CanvasPointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (event.button === 1) middleReleasedAt.current = event.timeStamp;
    const g = gesture.current;
    if (pointers.current.size > 0) {
      gesture.current = { kind: "idle" }; // One finger of a pinch is still down.
      return;
    }
    gesture.current = null;
    clearOverlay();
    if (g) finish(g, event);
    if (tool === "select" && !editor.editing && isDoubleTap(event)) {
      editor.editTextAt(toWorld(clientPoint(event)), hitReach(event));
    }
  };

  const handlePointerCancel = (event: CanvasPointerEvent) => {
    pointers.current.delete(event.pointerId);
    cancel();
    if (pointers.current.size === 0) gesture.current = null;
  };

  const handleDoubleClick = (event: ReactMouseEvent<SVGSVGElement>) => {
    if (tool === "select" && !editor.editing && !usesTouch.current) editor.editTextAt(toWorld(clientPoint(event)), HIT_REACH / view.k);
  };

  const toolCursor = tool === "select" ? hoverCursor : tool === "text" ? "text" : tool === "eraser" ? ERASER_CURSOR : "crosshair";

  return {
    marquee,
    guides,
    // A highlight from hovering with the arrow tool must not outlive a switch to another tool.
    bindTargets: isLinearType(tool) || dragCursor ? bindTargets : [],
    cursor: dragCursor ?? (spaceHeld || tool === "hand" ? "grab" : toolCursor),
    setSpaceHeld,
    cancel,
    isDragging: () => gesture.current !== null,
    /** On Linux, letting go of the middle button after panning also pastes whatever text is selected somewhere. */
    isAccidentalPaste: (event: ClipboardEvent) => event.timeStamp - middleReleasedAt.current < MIDDLE_PASTE_MS,
    /** Where pasted content goes: under the mouse, or in the middle of the screen. */
    pastePoint: () => (hovering.current ? toWorld(hovering.current) : centerOf(area)),
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
      onPointerLeave: () => {
        hovering.current = null;
        if (!gesture.current) setBindTargets([]);
      },
      // Keeps the browser from moving focus by itself, e.g. out of a text field that has just opened.
      onMouseDown: (event: ReactMouseEvent) => event.preventDefault(),
      onDoubleClick: handleDoubleClick,
      onContextMenu: (event: ReactMouseEvent) => event.preventDefault(),
    },
  };
}

export type Gestures = ReturnType<typeof useGestures>;
