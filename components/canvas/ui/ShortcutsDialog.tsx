import { X } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import { canvasCopy } from "@/content/canvas/copy";
import { TOOLS } from "../tools";
import { IconButton } from "./controls";
import { useShortcutLabels } from "./shortcutLabels";

const { help, actions, tools, lockTool } = canvasCopy;

interface Shortcut {
  label: string;
  /** Alternatives that do the same thing. */
  combos: readonly string[];
}

const TOOL_SHORTCUTS: Shortcut[] = [
  ...TOOLS.map(({ id, keys }) => ({ label: tools[id], combos: keys })),
  { label: lockTool, combos: ["q"] },
];

const VIEW_SHORTCUTS: Shortcut[] = [
  { label: help.pan, combos: [help.wheel, `Space+${help.drag}`] },
  { label: help.zoom, combos: [`mod+${help.wheel}`, "mod++", "mod+-"] },
  { label: actions.resetZoom, combos: ["mod+0"] },
  { label: actions.fit, combos: ["shift+1"] },
];

const EDITING_SHORTCUTS: Shortcut[] = [
  { label: help.editText, combos: ["Enter", `2×+${help.click}`] },
  { label: help.finishText, combos: ["Esc", "mod+Enter"] },
  { label: actions.undo, combos: ["mod+z"] },
  { label: actions.redo, combos: ["mod+shift+z"] },
  { label: help.copyPaste, combos: ["mod+c", "mod+v"] },
  { label: actions.duplicate, combos: ["mod+d"] },
  { label: help.dragCopy, combos: [`alt+${help.drag}`] },
  { label: actions.delete, combos: ["Del"] },
  { label: help.selectAll, combos: ["mod+a"] },
  { label: help.selectMore, combos: [`shift+${help.click}`] },
  { label: help.nudge, combos: ["←", "↑", "↓", "→"] },
  { label: help.forward, combos: ["mod+]"] },
  { label: help.backward, combos: ["mod+["] },
  { label: help.constrain, combos: [`shift+${help.drag}`] },
  { label: help.noSnap, combos: [`mod+${help.drag}`] },
];

function ShortcutList({ title, shortcuts }: { title: string; shortcuts: Shortcut[] }) {
  const { keysOf } = useShortcutLabels();
  return (
    <section>
      <h3 className="mb-1.5 text-xs font-semibold text-muted">{title}</h3>
      <dl className="divide-y divide-line/60 text-sm">
        {shortcuts.map(({ label, combos }) => (
          <div key={label} className="flex min-h-9 items-center justify-between gap-4 py-1">
            <dt className="text-secondary">{label}</dt>
            <dd className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
              {combos.map((combo, i) => (
                <Fragment key={combo}>
                  {i > 0 && <span aria-hidden>/</span>}
                  <span className="flex gap-1">
                    {keysOf(combo).map((key) => (
                      <kbd
                        key={key}
                        className="rounded-md border border-line bg-surface-2/60 px-1.5 py-0.5 font-sans text-[11px] font-medium text-foreground"
                      >
                        {key}
                      </kbd>
                    ))}
                  </span>
                </Fragment>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Everything the keyboard and mouse can do. Closes with Escape or a click outside. */
export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={help.title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="m-auto w-[min(52rem,calc(100vw-2rem))] rounded-2xl border border-line bg-card text-foreground shadow-2xl shadow-elevation/40 backdrop:bg-elevation/60 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex max-h-[min(44rem,calc(100dvh-3rem))] flex-col">
        <header className="flex shrink-0 items-center justify-between border-b border-line py-3 pl-6 pr-3">
          <h2 className="text-base font-semibold">{help.title}</h2>
          <IconButton label={help.close} shortcut="Esc" onClick={() => ref.current?.close()}>
            <X aria-hidden />
          </IconButton>
        </header>
        <div className="grid gap-x-10 gap-y-6 overflow-y-auto px-6 py-5 md:grid-cols-2">
          <div className="space-y-6">
            <ShortcutList title={help.tools} shortcuts={TOOL_SHORTCUTS} />
            <ShortcutList title={help.view} shortcuts={VIEW_SHORTCUTS} />
          </div>
          <ShortcutList title={help.editing} shortcuts={EDITING_SHORTCUTS} />
        </div>
      </div>
    </dialog>
  );
}
