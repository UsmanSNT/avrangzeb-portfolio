import { Lock, LockOpen } from "lucide-react";
import { Fragment } from "react";
import { canvasCopy } from "@/content/canvas/copy";
import type { Tool } from "../model/elements";
import { Bar, Divider, IconButton } from "./controls";
import { TOOL_GROUPS } from "../tools";

interface ToolbarProps {
  tool: Tool;
  locked: boolean;
  onToolChange: (tool: Tool) => void;
  onToggleLock: () => void;
}

export function Toolbar({ tool, locked, onToolChange, onToggleLock }: ToolbarProps) {
  return (
    <Bar role="group" aria-label={canvasCopy.toolbar} className="w-full max-w-md md:w-auto md:max-w-none">
      <IconButton label={canvasCopy.lockTool} shortcut="Q" active={locked} onClick={onToggleLock} className="max-md:hidden">
        {locked ? <Lock aria-hidden /> : <LockOpen aria-hidden />}
      </IconButton>
      {TOOL_GROUPS.map((group) => (
        <Fragment key={group[0].id}>
          <Divider className="max-md:hidden" />
          {group.map(({ id, icon: Icon, keys }) => (
            <IconButton
              key={id}
              label={canvasCopy.tools[id]}
              shortcut={keys.join(" / ").toUpperCase()}
              active={tool === id}
              onClick={() => onToolChange(id)}
              className="max-md:w-auto max-md:min-w-0 max-md:flex-1"
            >
              <Icon aria-hidden />
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-[3px] right-1 text-[9px] font-medium uppercase leading-none opacity-60 max-md:hidden"
              >
                {keys[0]}
              </span>
            </IconButton>
          ))}
        </Fragment>
      ))}
    </Bar>
  );
}
