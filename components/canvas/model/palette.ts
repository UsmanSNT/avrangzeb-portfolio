import type { ElementStyle, FontFamily } from "./elements";

/** Named colors are CSS variables of the site's theme, so a drawing reads equally well on a light and a dark board. */
export const THEME_COLORS = {
  ink: "--foreground",
  gray: "--muted",
  red: "--accent-red",
  amber: "--accent-amber",
  green: "--accent-green",
  blue: "--accent-blue",
  violet: "--accent-violet",
} as const;

export type ThemeColor = keyof typeof THEME_COLORS;

export const BOARD_COLOR = "--surface";
export const NO_FILL = "none";
export const STROKE_COLORS = Object.keys(THEME_COLORS) as ThemeColor[];
/** The same swatches, with "no fill" in the place of ink. */
export const FILL_COLORS = [NO_FILL, ...STROKE_COLORS.slice(1)] as const;

export const STROKE_WIDTHS = [2, 4, 6] as const;

export const FONT_SIZES = [
  { label: "S", value: 16 },
  { label: "M", value: 20 },
  { label: "L", value: 28 },
  { label: "XL", value: 40 },
] as const;

/** System stacks only: a PNG export cannot load web fonts. */
export const FONT_STACKS: Record<FontFamily, string> = {
  sans: `"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif`,
  mono: `"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace`,
};

export const DEFAULT_STYLE: ElementStyle = {
  stroke: "ink",
  fill: NO_FILL,
  strokeWidth: 2,
  strokeStyle: "solid",
  opacity: 100,
  fontFamily: "sans",
  fontSize: 20,
  textAlign: "center",
};

/** Turns a stored color into something CSS and SVG understand. Hex colors pass through. */
export function resolveColor(color: string): string {
  return color in THEME_COLORS ? `var(${THEME_COLORS[color as ThemeColor]})` : color;
}

/** Fills are opaque tints of the board: labels stay readable on them, and shapes cover what lies behind. */
export function resolveFill(color: string): string {
  return color === NO_FILL ? NO_FILL : `color-mix(in srgb, ${resolveColor(color)} 20%, var(${BOARD_COLOR}))`;
}
