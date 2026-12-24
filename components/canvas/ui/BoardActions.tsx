import { BrushCleaning, Download, SlidersHorizontal, Trash2 } from "lucide-react";
import { canvasCopy } from "@/content/canvas/copy";
import type { Editor } from "../hooks/useEditor";
import { Bar, IconButton } from "./controls";
import { isStylable } from "./StylePanel";

const copy = canvasCopy.actions;

interface BoardActionsProps {
  editor: Editor;
  styleOpen: boolean;
  onToggleStyle: () => void;
  onExport: () => void;
}

/** Actions on the whole board. Phones also get the style sheet and delete here, where desktops use the panel and keys. */
export function BoardActions({ editor, styleOpen, onToggleStyle, onExport }: BoardActionsProps) {
  const isEmpty = editor.elements.length === 0;
  return (
    <Bar role="group" aria-label={canvasCopy.style.actions}>
      {isStylable(editor) && (
        <IconButton label={canvasCopy.style.title} active={styleOpen} onClick={onToggleStyle} className="md:hidden">
          <SlidersHorizontal aria-hidden />
        </IconButton>
      )}
      {editor.selected.length > 0 && (
        <IconButton label={copy.delete} onClick={editor.remove} className="md:hidden">
          <Trash2 aria-hidden />
        </IconButton>
      )}
      <IconButton label={copy.export} disabled={isEmpty} onClick={onExport} className="gap-1.5 md:w-auto md:px-2.5">
        <Download aria-hidden />
        <span aria-hidden className="text-sm font-medium max-md:hidden">
          {copy.exportFormat}
        </span>
      </IconButton>
      <IconButton label={copy.clear} disabled={isEmpty} onClick={editor.clear}>
        <BrushCleaning aria-hidden />
      </IconButton>
    </Bar>
  );
}
