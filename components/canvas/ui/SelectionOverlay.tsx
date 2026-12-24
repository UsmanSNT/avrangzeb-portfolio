import { isLinear, isShape, type CanvasElement, type Rect, type View } from "../model/elements";
import { boundsOf, growRect, isSolid, unionRects } from "../model/geometry";
import { SELECTION_PADDING } from "../model/probe";
import { cornersOf } from "../model/resize";
import type { Guide } from "../model/snapping";
import { ShapeOutline } from "./ElementView";

interface SelectionOverlayProps {
  view: View;
  selected: CanvasElement[];
  /** Elements that the arrow being drawn is about to attach to. */
  bindTargets: CanvasElement[];
  guides: Guide[];
  marquee: Rect | null;
}

function Frame({ rect, ...svg }: { rect: Rect } & Omit<React.SVGProps<SVGRectElement>, "rect">) {
  return <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill="none" {...svg} />;
}

/** Selection frames, handles and drag hints. Drawn in board coordinates but at a constant size on screen. */
export function SelectionOverlay({ view, selected, bindTargets, guides, marquee }: SelectionOverlayProps) {
  const px = 1 / view.k;
  const line = { stroke: "var(--accent-cyan)", strokeWidth: 1.5 * px };
  const handle = { ...line, fill: "var(--card)" };

  const only = selected.length === 1 ? selected[0] : null;
  const frames = selected.map((el) => growRect(boundsOf(el), SELECTION_PADDING * px));
  const group = selected.length > 1 ? unionRects(frames) : null;

  return (
    <g pointerEvents="none" transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
      {bindTargets.map((el) => {
        const glow = { fill: "none", stroke: "var(--accent-cyan)", strokeOpacity: 0.35, strokeWidth: 8 * px };
        return isShape(el) ? <ShapeOutline key={el.id} el={el} {...glow} /> : <Frame key={el.id} rect={boundsOf(el)} {...glow} />;
      })}

      {!(only && isLinear(only)) &&
        frames.map((rect, i) => <Frame key={selected[i].id} rect={rect} rx={3 * px} {...line} strokeOpacity={only ? 1 : 0.55} />)}
      {group && (
        <Frame rect={growRect(group, 5 * px)} rx={4 * px} {...line} strokeDasharray={`${5 * px} ${4 * px}`} />
      )}

      {only && isSolid(only) &&
        cornersOf(frames[0]).map((corner, i) => (
          <rect key={i} x={corner.x - 4.5 * px} y={corner.y - 4.5 * px} width={9 * px} height={9 * px} rx={2 * px} {...handle} />
        ))}
      {only && isLinear(only) &&
        only.points.map((point, i) => <circle key={i} cx={point.x} cy={point.y} r={5.5 * px} {...handle} />)}

      {guides.map(({ axis, at, from, to }) => (
        <path
          key={`${axis}${at}`}
          d={axis === "x" ? `M${at} ${from}V${to}` : `M${from} ${at}H${to}`}
          stroke="var(--accent-violet)"
          strokeWidth={px}
        />
      ))}
      {marquee && <Frame rect={marquee} fill="var(--accent-cyan)" fillOpacity={0.08} stroke="var(--accent-cyan)" strokeWidth={px} />}
    </g>
  );
}
