import type { ButtonHTMLAttributes, HTMLAttributes, MouseEvent } from "react";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cyan";

export const surface =
  "rounded-xl border border-line bg-card/95 shadow-lg shadow-elevation/10 backdrop-blur-xl dark:shadow-elevation/50";

/** Finishes any inline typing and keeps focus off the button, so Space and Enter stay canvas shortcuts. */
function releaseFocus(event: MouseEvent) {
  event.preventDefault();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

/** A floating strip of buttons on top of the board. */
export function Bar({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div onMouseDown={releaseFocus} className={`flex items-center gap-0.5 p-1 ${surface} ${className}`} {...props} />;
}

export function Divider({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`mx-1 h-5 w-px shrink-0 bg-line ${className}`} />;
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  /** Shown in the tooltip next to the label. */
  shortcut?: string;
  /** Set for buttons that stay switched on. */
  active?: boolean;
}

export function IconButton({ label, shortcut, active, className = "", ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors disabled:pointer-events-none disabled:opacity-35 [&>svg]:h-[18px] [&>svg]:w-[18px] ${focusRing} ${
        active ? "bg-accent-cyan/15 text-cyan-text" : "text-muted hover:bg-hover/[0.08] hover:text-foreground"
      } ${className}`}
      {...props}
    />
  );
}
