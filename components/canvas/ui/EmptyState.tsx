import { Undo2, Workflow } from "lucide-react";
import { canvasCopy } from "@/content/canvas/copy";
import { focusRing } from "./controls";

const copy = canvasCopy.empty;

const button = `pointer-events-auto flex h-9 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors [&>svg]:h-4 [&>svg]:w-4 ${focusRing}`;

interface EmptyStateProps {
  /** Left out when there is nothing to bring back. */
  onUndo?: () => void;
  onOpenSample: () => void;
}

/** Shown on an empty board. Lets the pointer through, so drawing can start right on top of it. */
export function EmptyState({ onUndo, onOpenSample }: EmptyStateProps) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
      <div className="max-w-sm">
        <p className="text-lg font-semibold text-secondary">{copy.title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{copy.hint}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={onOpenSample}
            className={`${button} border-accent-cyan/40 bg-accent-cyan/10 text-cyan-text hover:bg-accent-cyan/20`}
          >
            <Workflow aria-hidden />
            {copy.sample}
          </button>
          {onUndo && (
            <button
              type="button"
              onClick={onUndo}
              className={`${button} border-line bg-card text-secondary hover:text-foreground`}
            >
              <Undo2 aria-hidden />
              {canvasCopy.actions.undo}
            </button>
          )}
        </div>
        <p className="mt-5 text-xs text-muted">{copy.saved}</p>
      </div>
    </div>
  );
}
