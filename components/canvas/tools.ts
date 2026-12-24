import {
  ArrowUpRight,
  Circle,
  Diamond,
  Eraser,
  Hand,
  Minus,
  MousePointer2,
  Pencil,
  Square,
  Type,
  type LucideIcon,
} from "lucide-react";
import type { Tool } from "./model/elements";

interface ToolDefinition {
  id: Tool;
  icon: LucideIcon;
  /** Shortcuts; the first one is shown on the button. */
  keys: readonly string[];
}

/** Toolbar order, grouped the way the dividers split it. */
export const TOOL_GROUPS: readonly (readonly ToolDefinition[])[] = [
  [
    { id: "select", icon: MousePointer2, keys: ["v", "1"] },
    { id: "hand", icon: Hand, keys: ["h"] },
  ],
  [
    { id: "rectangle", icon: Square, keys: ["r", "2"] },
    { id: "diamond", icon: Diamond, keys: ["d", "3"] },
    { id: "ellipse", icon: Circle, keys: ["o", "4"] },
  ],
  [
    { id: "arrow", icon: ArrowUpRight, keys: ["a", "5"] },
    { id: "line", icon: Minus, keys: ["l", "6"] },
    { id: "pen", icon: Pencil, keys: ["p", "7"] },
  ],
  [
    { id: "text", icon: Type, keys: ["t", "8"] },
    { id: "eraser", icon: Eraser, keys: ["e", "0"] },
  ],
];

export const TOOLS = TOOL_GROUPS.flat();

export function toolForKey(key: string): Tool | undefined {
  return TOOLS.find((tool) => tool.keys.includes(key))?.id;
}
