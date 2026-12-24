import { routeAll } from "./binding";
import type { CanvasElement } from "./elements";

const HISTORY_LIMIT = 200;
/** Repeats of the same small change (nudging, dragging a slider) within this time undo together. */
const MERGE_WINDOW_MS = 800;
const NO_MERGE = { key: "", at: 0 };

interface BoardSnapshot {
  elements: CanvasElement[];
  canUndo: boolean;
  canRedo: boolean;
  /** False until the stored drawing has been read, which only happens in the browser. */
  loaded: boolean;
  /** False when the latest finished change could not be stored. */
  saved: boolean;
}

const EMPTY: BoardSnapshot = { elements: [], canUndo: false, canRedo: false, loaded: false, saved: true };

/**
 * The drawing and its history, kept outside React so pointer handlers always see the latest state.
 * Every write passes through `routeAll`, so attached arrows can never be out of date, and every
 * finished change is handed to `save` at once, so closing the tab does not lose it.
 */
export function createBoard(save: (elements: CanvasElement[]) => boolean) {
  let snapshot = EMPTY;
  let past: CanvasElement[][] = [];
  let future: CanvasElement[][] = [];
  let lastMerge = NO_MERGE;
  const listeners = new Set<() => void>();

  const publish = (next: CanvasElement[], finished: boolean) => {
    const elements = routeAll(next);
    snapshot = {
      elements,
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      loaded: true,
      saved: finished ? save(elements) : snapshot.saved,
    };
    listeners.forEach((listener) => listener());
  };

  const remember = (before: CanvasElement[]) => {
    past = [...past.slice(1 - HISTORY_LIMIT), before];
    future = [];
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () => EMPTY,
    get elements() {
      return snapshot.elements;
    },

    load(elements: CanvasElement[]) {
      past = [];
      future = [];
      lastMerge = NO_MERGE;
      publish(elements, false);
    },

    /** Shows an intermediate state of a drag. Follow up with `record`, or preview the old state to cancel. */
    preview(elements: CanvasElement[]) {
      publish(elements, false);
    },

    /** Turns everything previewed since `before` into one undo step. */
    record(before: CanvasElement[]) {
      if (before === snapshot.elements) return;
      remember(before);
      lastMerge = NO_MERGE;
      publish(snapshot.elements, true);
    },

    /** Applies a finished change as one undo step. */
    commit(elements: CanvasElement[], mergeKey = "") {
      if (elements === snapshot.elements) return;
      const now = Date.now();
      const merges = mergeKey !== "" && mergeKey === lastMerge.key && now - lastMerge.at < MERGE_WINDOW_MS;
      if (!merges) remember(snapshot.elements);
      lastMerge = { key: mergeKey, at: now };
      publish(elements, true);
    },

    undo() {
      const previous = past.at(-1);
      if (!previous) return;
      past = past.slice(0, -1);
      future = [...future, snapshot.elements];
      lastMerge = NO_MERGE;
      publish(previous, true);
    },

    redo() {
      const next = future.at(-1);
      if (!next) return;
      future = future.slice(0, -1);
      past = [...past, snapshot.elements];
      lastMerge = NO_MERGE;
      publish(next, true);
    },
  };
}
