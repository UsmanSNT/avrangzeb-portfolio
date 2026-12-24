import { useLayoutEffect, useMemo, useState } from "react";
import { routeAll } from "../model/binding";
import type { CanvasElement, ElementStyle, Point, Tool } from "../model/elements";
import { boundsOfAll, centerOf } from "../model/geometry";
import {
  cloneElements,
  createText,
  moveElements,
  reorder,
  replaceElement,
  restyle,
  type LayerMove,
} from "../model/operations";
import { DEFAULT_STYLE } from "../model/palette";
import { textHostAt, type TextHost } from "../model/probe";
import { LINE_HEIGHT, refit } from "../model/text";
import { useBoard } from "./useBoard";
import { useViewport } from "./useViewport";

type Selection = ReadonlySet<string>;

interface Editing {
  /** The element without the current typing. Every keystroke is laid out from here, so growth can also shrink back. */
  base: TextHost;
  /** `base` with the text typed so far. */
  draft: TextHost;
  isNew: boolean;
}

const NOTHING: Selection = new Set();
const DUPLICATE_OFFSET = 24;

const withText = (el: TextHost, text: string) => refit(el, { ...el, text }) as TextHost;

/** State of the whiteboard and everything a user can do to it, independent of how it is triggered. */
export function useEditor() {
  const { board, elements, canUndo, canRedo, loaded, saved } = useBoard();
  const viewport = useViewport();
  const [tool, setTool] = useState<Tool>("select");
  const [locked, setLocked] = useState(false);
  const [style, setStyle] = useState<ElementStyle>(DEFAULT_STYLE);
  const [selection, setSelection] = useState<Selection>(NOTHING);
  const [editing, setEditing] = useState<Editing | null>(null);

  // Ids of deleted elements may linger in `selection`: harmless here, and undoing a delete reselects them.
  const selected = useMemo(() => elements.filter((el) => selection.has(el.id)), [elements, selection]);

  /** What is on screen: the board, plus the text being typed right now. */
  const visible = useMemo(
    () => (editing && !editing.isNew ? routeAll(replaceElement(elements, editing.draft)) : elements),
    [elements, editing],
  );

  // Before the first paint of the loaded drawing, so it does not jump into place.
  const { fit } = viewport;
  useLayoutEffect(() => {
    if (loaded) fit(board.elements);
  }, [loaded, board, fit]);

  const select = (ids: Iterable<string>) => setSelection(new Set(ids));

  const changeTool = (next: Tool) => {
    setTool(next);
    if (next !== "select" && next !== "hand") setSelection(NOTHING);
  };

  /** Called when a tool has done its job: back to selecting, unless the tool is locked. */
  const finishTool = (created: CanvasElement) => {
    if (locked) return;
    setTool("select");
    select([created.id]);
  };

  // ── Text ─────────────────────────────────────────────────────────────────

  const startEditing = (el: TextHost, isNew = false) => {
    setSelection(isNew ? NOTHING : new Set([el.id]));
    setEditing({ base: el, draft: el, isNew });
  };

  const typeText = (text: string) => {
    setEditing((current) => current && { ...current, draft: withText(current.base, text) });
  };

  /** Takes the final text from the field, which can be a composed character ahead of the draft. */
  const finishEditing = (typed: string) => {
    if (!editing) return;
    setEditing(null);
    const { base, isNew } = editing;
    const text = typed.trimEnd();
    const result = text === base.text ? base : withText(base, text);

    if (result.type === "text" && !text) {
      if (!isNew) board.commit(board.elements.filter((el) => el.id !== result.id));
      if (!locked) setTool("select");
      return;
    }
    if (isNew) board.commit([...board.elements, result]);
    else if (!board.elements.includes(result)) board.commit(replaceElement(board.elements, result));
    finishTool(result);
  };

  /** Edits whatever text belongs at `p`: a text, a shape's or arrow's label, or a new text. */
  const editTextAt = (p: Point, reach: number) => {
    const host = textHostAt(board.elements, p, reach);
    if (host) {
      startEditing(host);
      return;
    }
    const top = p.y - (style.fontSize * LINE_HEIGHT) / 2;
    startEditing(createText({ x: Math.round(p.x), y: Math.round(top) }, style), true);
  };

  const editSelected = () => {
    if (selected.length === 1 && selected[0].type !== "pen") startEditing(selected[0]);
  };

  // ── Changing the selection ───────────────────────────────────────────────

  const applyStyle = (patch: Partial<ElementStyle>) => {
    setStyle((current) => ({ ...current, ...patch }));
    if (editing) {
      const base = restyle(editing.base, patch) as TextHost;
      setEditing({ ...editing, base, draft: withText(base, editing.draft.text) });
    } else if (selected.length > 0) {
      const next = board.elements.map((el) => (selection.has(el.id) ? restyle(el, patch) : el));
      board.commit(next, `style:${Object.keys(patch).join()}`);
    }
  };

  const remove = () => {
    if (selected.length > 0) board.commit(board.elements.filter((el) => !selection.has(el.id)));
  };

  const insert = (copies: CanvasElement[]) => {
    if (copies.length === 0) return;
    board.commit([...board.elements, ...copies]);
    setTool("select");
    select(copies.map((el) => el.id));
  };

  const duplicate = () => insert(cloneElements(selected, DUPLICATE_OFFSET, DUPLICATE_OFFSET));

  const nudge = (dx: number, dy: number) => {
    if (selected.length > 0) board.commit(moveElements(board.elements, selection, dx, dy), "nudge");
  };

  const arrange = (move: LayerMove) => board.commit(reorder(board.elements, selection, move));

  // ── Clipboard ────────────────────────────────────────────────────────────

  /** Pastes copied elements, centered on `at`. */
  const pasteElements = (source: CanvasElement[], at: Point) => {
    const bounds = boundsOfAll(source);
    if (!bounds) return;
    const center = centerOf(bounds);
    insert(cloneElements(source, Math.round(at.x - center.x), Math.round(at.y - center.y)));
  };

  const pasteText = (text: string, at: Point) => {
    const el = createText(at, style, text);
    const bounds = boundsOfAll([el])!;
    insert([{ ...el, x: Math.round(at.x - bounds.w / 2), y: Math.round(at.y - bounds.h / 2) }]);
  };

  return {
    board,
    viewport,
    elements,
    visible,
    canUndo,
    canRedo,
    loaded,
    saved,
    tool,
    changeTool,
    finishTool,
    locked,
    toggleLock: () => setLocked((current) => !current),
    style,
    applyStyle,
    selection,
    selected,
    select,
    selectAll: () => select(board.elements.map((el) => el.id)),
    editing,
    typeText,
    finishEditing,
    editTextAt,
    editSelected,
    remove,
    duplicate,
    nudge,
    arrange,
    insert,
    pasteElements,
    pasteText,
    clear: () => {
      if (board.elements.length > 0) board.commit([]);
    },
  };
}

export type Editor = ReturnType<typeof useEditor>;
