import { useSyncExternalStore } from "react";

const MAC_KEYS: Record<string, string> = { mod: "⌘", shift: "⇧", alt: "⌥" };
const PC_KEYS: Record<string, string> = { mod: "Ctrl", shift: "Shift", alt: "Alt" };

const neverChanges = () => () => {};
const readIsMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Turns "mod+shift+z" into the key names printed on the visitor's keyboard. "mod++" ends in the plus key. */
export function useShortcutLabels() {
  const isMac = useSyncExternalStore(neverChanges, readIsMac, () => false);
  const names = isMac ? MAC_KEYS : PC_KEYS;

  const keysOf = (combo: string): string[] =>
    combo.split(/\+(?=.)/).map((key) => names[key] ?? (key.length === 1 ? key.toUpperCase() : key));

  return { isMac, keysOf, labelOf: (combo: string) => keysOf(combo).join(isMac ? "" : "+") };
}
