import { Maximize, Redo2, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import { canvasCopy } from "@/content/canvas/copy";
import type { Editor } from "../hooks/useEditor";
import { Bar, Divider, IconButton, focusRing } from "./controls";
import { useShortcutLabels } from "./shortcutLabels";

const copy = canvasCopy.actions;

/** History and zoom. */
export function ViewControls({ editor }: { editor: Editor }) {
  const { board, viewport, elements, canUndo, canRedo } = editor;
  const { labelOf } = useShortcutLabels();
  const percent = `${Math.round(viewport.view.k * 100)}%`;

  return (
    <Bar role="group" aria-label={canvasCopy.help.view}>
      <IconButton label={copy.undo} shortcut={labelOf("mod+z")} disabled={!canUndo} onClick={board.undo}>
        <Undo2 aria-hidden />
      </IconButton>
      <IconButton label={copy.redo} shortcut={labelOf("mod+shift+z")} disabled={!canRedo} onClick={board.redo}>
        <Redo2 aria-hidden />
      </IconButton>
      <Divider />
      <IconButton label={copy.zoomOut} shortcut={labelOf("mod+-")} onClick={viewport.zoomOut} className="max-md:hidden">
        <ZoomOut aria-hidden />
      </IconButton>
      <button
        type="button"
        onClick={viewport.resetZoom}
        aria-label={`${percent}. ${copy.resetZoom}`}
        title={`${copy.resetZoom} (${labelOf("mod+0")})`}
        className={`h-9 w-13 rounded-lg text-xs font-medium tabular-nums text-muted transition-colors hover:bg-hover/[0.08] hover:text-foreground ${focusRing}`}
      >
        {percent}
      </button>
      <IconButton label={copy.zoomIn} shortcut={labelOf("mod++")} onClick={viewport.zoomIn} className="max-md:hidden">
        <ZoomIn aria-hidden />
      </IconButton>
      <IconButton
        label={copy.fit}
        shortcut={labelOf("shift+1")}
        disabled={elements.length === 0}
        onClick={() => viewport.fit(elements)}
      >
        <Maximize aria-hidden />
      </IconButton>
    </Bar>
  );
}
