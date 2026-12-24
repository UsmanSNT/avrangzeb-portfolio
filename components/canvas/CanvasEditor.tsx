"use client";

import { CircleQuestionMark, LocateFixed } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { canvasCopy } from "@/content/canvas/copy";
import { useEditor } from "./hooks/useEditor";
import { useGestures } from "./hooks/useGestures";
import { useShortcuts } from "./hooks/useShortcuts";
import type { View } from "./model/elements";
import { exportPng } from "./model/exportImage";
import { boundsOfAll, rectsOverlap } from "./model/geometry";
import { createSample } from "./model/sample";
import { BoardActions } from "./ui/BoardActions";
import { Bar, IconButton, focusRing } from "./ui/controls";
import { ElementView } from "./ui/ElementView";
import { EmptyState } from "./ui/EmptyState";
import { SelectionOverlay } from "./ui/SelectionOverlay";
import { ShortcutsDialog } from "./ui/ShortcutsDialog";
import { StylePanel, isStylable } from "./ui/StylePanel";
import { TextEditor } from "./ui/TextEditor";
import { Toolbar } from "./ui/Toolbar";
import { ViewControls } from "./ui/ViewControls";

/** Dots that move with the board. Zoomed far out, only every fifth one is left. */
function Grid({ view }: { view: View }) {
  const step = view.k < 0.4 ? 120 : 24;
  return (
    <>
      <pattern
        id="canvas-grid"
        width={step}
        height={step}
        patternUnits="userSpaceOnUse"
        patternTransform={`translate(${view.x} ${view.y}) scale(${view.k})`}
      >
        <circle cx={step / 2} cy={step / 2} r={1 / view.k} fill="var(--subtle)" opacity={0.45} />
      </pattern>
      <rect width="100%" height="100%" fill="url(#canvas-grid)" />
    </>
  );
}

/** The whiteboard: a pannable SVG board with floating controls around its edges. */
export function CanvasEditor() {
  const editor = useEditor();
  const gestures = useGestures(editor);
  const [helpOpen, setHelpOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const worldRef = useRef<SVGGElement>(null);

  const { board, viewport, elements, visible, editing } = editor;
  const { rootRef, svgRef, view, area } = viewport;
  useShortcuts({ editor, gestures, paused: helpOpen, onHelp: () => setHelpOpen(true) });

  const exportDrawing = () => {
    exportPng(worldRef.current!, elements, canvasCopy.exportName).then(
      () => setExportFailed(false),
      () => setExportFailed(true),
    );
  };

  const openSample = () => {
    const sample = createSample(canvasCopy.sample);
    editor.insert(sample);
    editor.select([]);
    viewport.fit(board.elements);
  };

  const drawing = useMemo(() => boundsOfAll(elements), [elements]);
  const isOutOfSight = drawing !== null && area.w > 0 && !rectsOverlap(drawing, area);
  const notice = !editor.saved ? canvasCopy.saveFailed : exportFailed ? canvasCopy.exportFailed : null;

  return (
    <div ref={rootRef} className="relative h-full w-full touch-none select-none overflow-hidden bg-surface">
      <svg
        ref={svgRef}
        role="application"
        aria-label={canvasCopy.board}
        className="absolute inset-0 h-full w-full touch-none"
        style={{ cursor: gestures.cursor }}
        {...gestures.handlers}
      >
        <Grid view={view} />
        <g ref={worldRef} transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {visible.map((el) => (
            <ElementView key={el.id} element={el} hideText={editing?.draft.id === el.id} />
          ))}
        </g>
        <SelectionOverlay
          view={view}
          selected={editing ? [] : editor.selected}
          bindTargets={elements.filter((el) => gestures.bindTargets.includes(el.id))}
          guides={gestures.guides}
          marquee={gestures.marquee}
        />
      </svg>

      {editing && (
        <TextEditor
          key={editing.draft.id}
          draft={editing.draft}
          view={view}
          onChange={editor.typeText}
          onDone={editor.finishEditing}
        />
      )}
      {editor.loaded && elements.length === 0 && !editing && (
        <EmptyState onUndo={editor.canUndo ? board.undo : undefined} onOpenSample={openSample} />
      )}

      {/* Tools sit on top of the board on larger screens and within thumb reach on phones. */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex justify-center *:pointer-events-auto md:bottom-auto md:top-3">
        <Toolbar
          tool={editor.tool}
          locked={editor.locked}
          onToolChange={editor.changeTool}
          onToggleLock={editor.toggleLock}
        />
      </div>

      {isStylable(editor) && (
        <div
          className={`pointer-events-none absolute inset-x-3 bottom-[4.25rem] z-10 *:pointer-events-auto md:inset-x-auto md:bottom-[4.25rem] md:left-3 md:top-[4.25rem] md:block lg:top-3 ${styleOpen ? "block" : "hidden"}`}
        >
          <StylePanel editor={editor} />
        </div>
      )}

      <div className="absolute left-3 top-3 z-20 md:bottom-3 md:top-auto">
        <ViewControls editor={editor} />
      </div>
      <div className="absolute right-3 top-3 z-20">
        <BoardActions
          editor={editor}
          styleOpen={styleOpen}
          onToggleStyle={() => setStyleOpen((open) => !open)}
          onExport={exportDrawing}
        />
      </div>
      <div className="absolute bottom-3 right-3 z-20 max-md:hidden">
        <Bar>
          <IconButton label={canvasCopy.help.title} shortcut="?" onClick={() => setHelpOpen(true)}>
            <CircleQuestionMark aria-hidden />
          </IconButton>
        </Bar>
      </div>

      {isOutOfSight && (
        <div className="absolute bottom-[4.25rem] left-1/2 z-20 -translate-x-1/2 md:bottom-3">
          <Bar>
            <button
              type="button"
              onClick={() => viewport.fit(elements)}
              className={`flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-cyan-text transition-colors hover:bg-hover/[0.08] ${focusRing}`}
            >
              <LocateFixed className="h-4 w-4" aria-hidden />
              {canvasCopy.actions.backToDrawing}
            </button>
          </Bar>
        </div>
      )}
      {notice && (
        <p
          role="alert"
          className="absolute left-1/2 top-[4.25rem] z-20 w-max max-w-[min(30rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-xl border border-accent-amber/40 bg-card px-4 py-2.5 text-sm text-amber-text shadow-lg shadow-elevation/20"
        >
          {notice}
        </p>
      )}
      {helpOpen && <ShortcutsDialog onClose={() => setHelpOpen(false)} />}
    </div>
  );
}
