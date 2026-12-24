import { useEffect, useState, useSyncExternalStore } from "react";
import { createBoard } from "../model/board";
import { STORAGE_KEY, loadElements, saveElements } from "../model/storage";

/** The stored drawing as a live board, kept in step with other tabs that have it open. */
export function useBoard() {
  const [board] = useState(() => createBoard(saveElements));
  const snapshot = useSyncExternalStore(board.subscribe, board.getSnapshot, board.getServerSnapshot);

  useEffect(() => {
    board.load(loadElements());
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) board.load(loadElements());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [board]);

  return { board, ...snapshot };
}
