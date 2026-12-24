import type { CanvasElement } from "./elements";
import { boundsOfAll, growRect } from "./geometry";
import { BOARD_COLOR, THEME_COLORS } from "./palette";

const PADDING = 40;
const SCALE = 2;
/** Browsers refuse to allocate much larger canvases. */
const MAX_SIDE = 8192;

function download(blob: Blob, fileName: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/**
 * Rasterizes the drawing from the live SVG, so the file matches the screen. The image is rendered
 * outside the page, so it carries its own copy of the theme's current colors. Rejects when the
 * browser cannot produce the image.
 */
export async function exportPng(world: SVGGElement, elements: CanvasElement[], fileName: string): Promise<void> {
  const bounds = boundsOfAll(elements);
  if (!bounds) return;

  const { x, y, w, h } = growRect(bounds, PADDING);
  const scale = Math.min(SCALE, MAX_SIDE / Math.max(w, h));
  const width = Math.ceil(w * scale);
  const height = Math.ceil(h * scale);

  const clone = world.cloneNode(true) as SVGGElement;
  clone.removeAttribute("transform");
  // XMLSerializer (not outerHTML) keeps special characters in labels valid XML.
  const drawing = new XMLSerializer().serializeToString(clone);
  const theme = getComputedStyle(world);
  const colors = [BOARD_COLOR, ...Object.values(THEME_COLORS)].map((name) => `${name}:${theme.getPropertyValue(name)}`);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${w} ${h}" style="${colors.join(";")}">` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${BOARD_COLOR})"/>${drawing}</svg>`;

  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")?.drawImage(image, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The browser could not create the image.");
    download(blob, fileName);
  } finally {
    URL.revokeObjectURL(url);
  }
}
