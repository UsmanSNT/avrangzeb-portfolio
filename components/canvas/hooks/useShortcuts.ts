import { useEffect, useEffectEvent } from "react";
import { fromClipboard, toClipboard } from "../model/storage";
import { toolForKey } from "../tools";
import type { Editor } from "./useEditor";
import type { Gestures } from "./useGestures";

const NUDGE_FAR = 10;
const ARROWS: Record<string, [number, number]> = {
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  arrowup: [0, -1],
  arrowdown: [0, 1],
};

/** The Latin letter on the pressed key, so shortcuts also work on Cyrillic and Korean layouts. */
function latinKey(event: KeyboardEvent): string {
  const isForeign = event.key.length === 1 && event.key > "\u007f";
  return isForeign && event.code.startsWith("Key") ? event.code.slice(3).toLowerCase() : event.key.toLowerCase();
}

function isTextField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("textarea, select, input:not([type=range], [type=color])"))
  );
}

/** Whether the focused control needs this key itself, so it must not act on the board. */
function isClaimed(event: KeyboardEvent): boolean {
  const { target, key } = event;
  if (isTextField(target)) return true;
  if (!(target instanceof HTMLElement)) return false;
  if (key === "Enter" || key === " ") return target.matches("a, button, input");
  return key.startsWith("Arrow") && target.matches("input[type=range]");
}

interface ShortcutsOptions {
  editor: Editor;
  gestures: Gestures;
  /** True while a dialog covers the board. */
  paused: boolean;
  onHelp: () => void;
}

/** Keyboard and clipboard control of the board. */
export function useShortcuts({ editor, gestures, paused, onHelp }: ShortcutsOptions) {
  const { board, viewport } = editor;

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (paused || isClaimed(event)) return;
    const key = latinKey(event);
    const run = (action: () => void) => {
      event.preventDefault();
      action();
    };

    if (gestures.isDragging()) {
      if (key === "escape") run(gestures.cancel);
      return;
    }

    if (event.metaKey || event.ctrlKey) {
      const far = event.shiftKey || event.altKey;
      if (key === "z") run(event.shiftKey ? board.redo : board.undo);
      else if (key === "y") run(board.redo);
      else if (key === "a") run(editor.selectAll);
      else if (key === "d") run(editor.duplicate);
      else if (event.code === "BracketRight") run(() => editor.arrange(far ? "front" : "forward"));
      else if (event.code === "BracketLeft") run(() => editor.arrange(far ? "back" : "backward"));
      else if (key === "=" || key === "+") run(viewport.zoomIn);
      else if (key === "-" || key === "_") run(viewport.zoomOut);
      else if (key === "0") run(viewport.resetZoom);
      return;
    }
    if (event.altKey) return;

    if (key === " ") run(() => gestures.setSpaceHeld(true));
    else if (key === "?") run(onHelp);
    else if (event.shiftKey && event.code === "Digit1") run(() => viewport.fit(board.elements));
    else if (key in ARROWS && editor.selected.length > 0) {
      const [x, y] = ARROWS[key];
      const step = event.shiftKey ? NUDGE_FAR : 1;
      run(() => editor.nudge(x * step, y * step));
    } else if (event.shiftKey) return;
    else if (key === "enter") run(editor.editSelected);
    else if (key === "delete" || key === "backspace") run(editor.remove);
    else if (key === "q") run(editor.toggleLock);
    else if (key === "escape") {
      run(() => {
        editor.changeTool("select");
        editor.select([]);
      });
    } else {
      const tool = toolForKey(key);
      if (tool) run(() => editor.changeTool(tool));
    }
  });

  const releaseSpace = useEffectEvent(() => gestures.setSpaceHeld(false));

  const onCopy = useEffectEvent((event: ClipboardEvent) => {
    if (paused || isTextField(event.target) || editor.selected.length === 0 || !event.clipboardData) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", toClipboard(editor.selected));
    if (event.type === "cut") editor.remove();
  });

  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    if (paused || isTextField(event.target) || gestures.isAccidentalPaste(event)) return;
    const text = event.clipboardData?.getData("text/plain") ?? "";
    if (!text.trim()) return;
    event.preventDefault();
    const copied = fromClipboard(text);
    if (copied) editor.pasteElements(copied, gestures.pastePoint());
    else editor.pasteText(text.replace(/\r\n?/g, "\n").replaceAll("\t", "  ").trimEnd(), gestures.pastePoint());
  });

  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener("keydown", (event) => onKeyDown(event), { signal });
    window.addEventListener("keyup", (event) => event.key === " " && releaseSpace(), { signal });
    window.addEventListener("blur", () => releaseSpace(), { signal });
    document.addEventListener("copy", (event) => onCopy(event), { signal });
    document.addEventListener("cut", (event) => onCopy(event), { signal });
    document.addEventListener("paste", (event) => onPaste(event), { signal });
    return () => listeners.abort();
  }, []);
}
