import { useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { canvasCopy } from "@/content/canvas/copy";
import { NO_FILL, resolveColor, resolveFill, type ThemeColor } from "../model/palette";
import { focusRing } from "./controls";

const copy = canvasCopy.style;

interface FieldProps {
  label: string;
  /** Current value, shown opposite the label. */
  value?: string;
  className?: string;
  children: ReactNode;
}

export function Field({ label, value, className = "", children }: FieldProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={`min-w-0 ${className}`}>
      <div className="mb-1.5 flex justify-between text-xs text-muted">
        <span id={id}>{label}</span>
        {value && <span className="tabular-nums">{value}</span>}
      </div>
      {children}
    </div>
  );
}

export function Segments({ children }: { children: ReactNode }) {
  return <div className="flex gap-0.5 rounded-lg bg-hover/[0.05] p-0.5">{children}</div>;
}

interface SegmentProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  shortcut?: string;
  /** Set for options, left out for plain actions. */
  active?: boolean;
}

export function Segment({ label, shortcut, active, className = "", ...props }: SegmentProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={`flex h-7 min-w-0 flex-1 items-center justify-center rounded-md text-xs font-medium transition-colors ${focusRing} ${
        active ? "bg-accent-cyan/15 text-cyan-text" : "text-muted hover:bg-hover/[0.08] hover:text-foreground"
      } ${className}`}
      {...props}
    />
  );
}

/** Where the color picker opens while a theme color, which has no single hex value, is in use. */
const PICKER_START = "#38bdf8";
const isCustom = (color: string | undefined) => color?.startsWith("#") ?? false;

/** The ring marks the color in use; keyboard focus shows as the same ring in the text color. */
const swatch =
  "relative h-6 w-6 rounded-md border outline-offset-2 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-foreground";
const swatchActive = "outline-2 outline-accent-cyan";

interface ColorFieldProps {
  label: string;
  colors: readonly string[];
  value: string | undefined;
  /** Shows the colors as the tints that fills are drawn with. */
  tinted?: boolean;
  onChange: (color: string) => void;
}

export function ColorField({ label, colors, value, tinted = false, onChange }: ColorFieldProps) {
  const looks = (color: string) => ({
    background: (tinted ? resolveFill : resolveColor)(color),
    borderColor: resolveColor(color),
  });

  return (
    <Field label={label}>
      <div className="grid grid-cols-8 justify-items-center">
        {colors.map((color) => {
          const name = color === NO_FILL ? copy.noFill : copy.colors[color as ThemeColor];
          return (
            <button
              key={color}
              type="button"
              aria-label={name}
              aria-pressed={value === color}
              title={name}
              onClick={() => onChange(color)}
              className={`${swatch} ${value === color ? swatchActive : ""} ${
                color === NO_FILL
                  ? "border-line bg-[linear-gradient(to_top_right,transparent_46%,var(--accent-red)_46%,var(--accent-red)_54%,transparent_54%)]"
                  : ""
              }`}
              style={color === NO_FILL ? undefined : looks(color)}
            />
          );
        })}
        <label
          title={copy.customColor}
          className={`${swatch} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-foreground ${
            isCustom(value)
              ? swatchActive
              : "border-line bg-[conic-gradient(#f87171,#fbbf24,#34d399,#38bdf8,#a78bfa,#f472b6,#f87171)]"
          }`}
          style={value && isCustom(value) ? looks(value) : undefined}
        >
          <input
            type="color"
            aria-label={`${label}: ${copy.customColor}`}
            value={value && isCustom(value) ? value : PICKER_START}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </Field>
  );
}
