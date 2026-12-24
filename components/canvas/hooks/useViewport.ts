import { useCallback, useEffect, useRef, useState } from "react";
import type { CanvasElement, Point, Rect, View } from "../model/elements";
import { boundsOfAll, centerOf, clamp } from "../model/geometry";

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 1.2;
const FIT_MARGIN = 88;
/** Kept free for the style panel on the left, except on screens too narrow to spare it. */
const PANEL = { width: 288, minScreen: 900 };
/** Caps a single wheel event, so one mouse notch zooms by a comfortable step. */
const MAX_WHEEL_DELTA = 20;

/** Safari-only event for trackpad pinches; not part of the standard DOM types. */
interface TrackpadPinchEvent extends Event {
  scale: number;
  clientX: number;
  clientY: number;
}

export const clampZoom = (k: number): number => clamp(k, MIN_ZOOM, MAX_ZOOM);

/** Whole pixels at 100%, where half-pixel offsets would blur every line. */
const settle = (view: View): View => (view.k === 1 ? { x: Math.round(view.x), y: Math.round(view.y), k: 1 } : view);

/** Pan and zoom of the board, and conversions between screen and board coordinates. */
export function useViewport() {
  /** The whole editor, including the controls floating on top of the board. */
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setSize({ w: contentRect.width, h: contentRect.height });
    });
    observer.observe(rootRef.current!);
    return () => observer.disconnect();
  }, []);

  /** The part of the board that is on screen. */
  const area: Rect = { x: -view.x / view.k, y: -view.y / view.k, w: size.w / view.k, h: size.h / view.k };

  const toLocal = useCallback((client: Point): Point => {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: client.x - rect.left, y: client.y - rect.top };
  }, []);

  const toWorld = (client: Point, from: View = view): Point => {
    const local = toLocal(client);
    return { x: (local.x - from.x) / from.k, y: (local.y - from.y) / from.k };
  };

  /** Changes the zoom while keeping whatever is at `anchor` (canvas pixels) in place. */
  const zoomAround = useCallback((anchor: Point, zoom: (k: number) => number) => {
    setView((v) => {
      const k = clampZoom(zoom(v.k));
      return settle({ k, x: anchor.x - ((anchor.x - v.x) * k) / v.k, y: anchor.y - ((anchor.y - v.y) * k) / v.k });
    });
  }, []);

  const middle = { x: size.w / 2, y: size.h / 2 };
  const zoomIn = () => zoomAround(middle, (k) => k * ZOOM_STEP);
  const zoomOut = () => zoomAround(middle, (k) => k / ZOOM_STEP);
  const resetZoom = () => zoomAround(middle, () => 1);

  /** Centers the drawing clear of the controls, zooming out if it does not fit but never magnifying it. */
  const fit = useCallback((elements: CanvasElement[]) => {
    const { width, height } = svgRef.current!.getBoundingClientRect();
    const bounds = boundsOfAll(elements);
    if (!bounds) {
      setView({ x: 0, y: 0, k: 1 });
      return;
    }
    const right = Math.min(FIT_MARGIN, width * 0.08);
    const left = width < PANEL.minScreen ? right : PANEL.width;
    const room = Math.min((width - left - right) / bounds.w, (height - FIT_MARGIN * 2) / bounds.h);
    const k = clamp(room, MIN_ZOOM, 1);
    const x = Math.max(left, (width - bounds.w * k) / 2);
    setView(settle({ k, x: x - bounds.x * k, y: height / 2 - centerOf(bounds).y * k }));
  }, []);

  // React attaches wheel listeners as passive, which would let the browser zoom the page along with the board.
  useEffect(() => {
    const root = rootRef.current!;

    const onWheel = (event: WheelEvent) => {
      const zooms = event.ctrlKey || event.metaKey;
      // Text being typed lies on the board and moves with it. The other controls scroll on their own.
      const onBoard = event.target instanceof HTMLTextAreaElement || svgRef.current!.contains(event.target as Node);
      if (zooms || onBoard) event.preventDefault();
      if (!onBoard) return;
      if (zooms) {
        const delta = clamp(event.deltaY, -MAX_WHEEL_DELTA, MAX_WHEEL_DELTA);
        zoomAround(toLocal({ x: event.clientX, y: event.clientY }), (k) => k * Math.exp(-delta * 0.01));
        return;
      }
      // Mice have no horizontal wheel, so Shift turns the vertical one sideways.
      const sideways = event.shiftKey && event.deltaX === 0;
      const dx = sideways ? event.deltaY : event.deltaX;
      const dy = sideways ? 0 : event.deltaY;
      setView((v) => settle({ ...v, x: v.x - dx, y: v.y - dy }));
    };

    let lastScale = 1;
    const onPinchStart = (event: Event) => {
      event.preventDefault();
      lastScale = 1;
    };
    const onPinch = (event: Event) => {
      event.preventDefault();
      const { scale, clientX, clientY } = event as TrackpadPinchEvent;
      const factor = scale / lastScale;
      lastScale = scale;
      zoomAround(toLocal({ x: clientX, y: clientY }), (k) => k * factor);
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    // Safari on a Mac reports trackpad pinches this way instead of as ctrl+wheel. Touch screens send
    // the same events next to regular pointer events, which already handle the pinch there.
    const isTouchDevice = navigator.maxTouchPoints > 0;
    if (!isTouchDevice) {
      root.addEventListener("gesturestart", onPinchStart);
      root.addEventListener("gesturechange", onPinch);
    }
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("gesturestart", onPinchStart);
      root.removeEventListener("gesturechange", onPinch);
    };
  }, [toLocal, zoomAround]);

  return { rootRef, svgRef, view, setView, area, toLocal, toWorld, zoomIn, zoomOut, resetZoom, fit };
}

export type Viewport = ReturnType<typeof useViewport>;
