import type { ReactNode } from "react";
import type { DeviceModel, DevicePartIds } from "@/content/network-courses";

/**
 * Hardware drawings for the "device" visual. Metal, plastic and port colours are physical colours,
 * so they stay the same in both themes (like a product photo). Hotspots are in viewBox units.
 */
export type Spot = { x: number; y: number; w: number; h: number; marker?: readonly [number, number] };

export type Panel<M extends DeviceModel> = {
  width: number;
  height: number;
  /** Largest width the drawing is shown at (CSS). */
  maxWidth: string;
  /** "tall" drawings sit beside the part list on wide screens. */
  shape: "wide" | "tall";
  spots: Record<DevicePartIds[M], Spot>;
  art: ReactNode;
};

const C = {
  chassis: "#1e293b",
  edge: "#334155",
  face: "#273449",
  hole: "#0b1220",
  frame: "#475569",
  metal: "#94a3b8",
  light: "#cbd5e1",
  green: "#22c55e",
  amber: "#f59e0b",
  console: "#7dd3fc",
};

function Rj45Jack({
  x,
  y,
  w = 14,
  h = 13,
  stroke = C.frame,
  flip = false,
  strokeWidth = 1,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  stroke?: string;
  flip?: boolean;
  strokeWidth?: number;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill={C.hole} stroke={stroke} strokeWidth={strokeWidth} />
      <rect x={x + w * 0.3} y={flip ? y + h - 3 : y} width={w * 0.4} height={3} fill={stroke} opacity={0.8} />
    </g>
  );
}

const switchPanel: Panel<"switch"> = {
  width: 400,
  height: 96,
  maxWidth: "40rem",
  shape: "wide",
  spots: {
    leds: { x: 20, y: 22, w: 42, h: 40 },
    mode: { x: 20, y: 62, w: 24, h: 22, marker: [20, 84] },
    ports: { x: 66, y: 22, w: 224, h: 48 },
    uplinks: { x: 292, y: 28, w: 68, h: 36 },
    console: { x: 360, y: 30, w: 26, h: 26 },
  },
  art: (
    <g>
      {[0, 388].map((x) => (
        <g key={x}>
          <rect x={x} y={14} width={12} height={68} rx={2} fill={C.edge} />
          <circle cx={x + 6} cy={26} r={2.5} fill={C.hole} />
          <circle cx={x + 6} cy={70} r={2.5} fill={C.hole} />
        </g>
      ))}
      <rect x={10} y={8} width={380} height={80} rx={5} fill={C.chassis} stroke={C.edge} strokeWidth={1.5} />
      {(
        [
          [30, C.green],
          [42, C.green],
          [54, C.amber],
        ] as const
      ).map(([y, colour]) => (
        <g key={y}>
          <circle cx={30} cy={y} r={3.2} fill={colour} />
          <rect x={38} y={y - 1} width={16} height={2} rx={1} fill={C.frame} />
        </g>
      ))}
      <circle cx={31} cy={72} r={5.5} fill={C.edge} stroke="#64748b" strokeWidth={1.2} />
      {Array.from({ length: 12 }, (_, c) => {
        const x = 72 + c * 17 + (c >= 6 ? 8 : 0);
        return (
          <g key={c}>
            <Rj45Jack x={x} y={28} />
            <Rj45Jack x={x} y={51} flip />
            <rect x={x + 4} y={44.5} width={6} height={2.6} rx={1} fill={c % 4 === 1 ? C.amber : C.green} opacity={c % 5 === 3 ? 0.25 : 0.95} />
          </g>
        );
      })}
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i}>
          <rect x={296 + i * 16} y={34} width={13} height={24} rx={1} fill={C.hole} stroke={C.metal} strokeWidth={1.1} />
          <rect x={298.5 + i * 16} y={37} width={8} height={2} fill={C.metal} opacity={0.6} />
        </g>
      ))}
      <Rj45Jack x={366} y={36} w={16} h={14} stroke={C.console} strokeWidth={1.6} />
    </g>
  ),
};

const routerPanel: Panel<"router"> = {
  width: 400,
  height: 110,
  maxWidth: "40rem",
  shape: "wide",
  spots: {
    power: { x: 14, y: 28, w: 58, h: 46 },
    slots: { x: 80, y: 14, w: 116, h: 80 },
    console: { x: 206, y: 34, w: 30, h: 40 },
    usb: { x: 240, y: 22, w: 32, h: 20 },
    ports: { x: 284, y: 28, w: 100, h: 36 },
  },
  art: (
    <g>
      <rect x={4} y={6} width={392} height={98} rx={6} fill={C.chassis} stroke={C.edge} strokeWidth={1.5} />
      <rect x={18} y={34} width={30} height={34} rx={4} fill={C.hole} stroke="#64748b" strokeWidth={1.2} />
      {[
        [24, 48],
        [31.5, 42],
        [39, 48],
      ].map(([x, y]) => (
        <rect key={x} x={x} y={y} width={3} height={9} fill={C.metal} />
      ))}
      <rect x={54} y={38} width={12} height={26} rx={2} fill={C.hole} stroke="#64748b" strokeWidth={1.2} />
      <rect x={56} y={40} width={8} height={11} rx={1} fill={C.frame} />
      {[18, 58].map((y) => (
        <g key={y}>
          <rect x={84} y={y} width={108} height={32} rx={3} fill={C.face} stroke={C.frame} strokeWidth={1.2} />
          <circle cx={92} cy={y + 16} r={3} fill={C.metal} />
          <circle cx={184} cy={y + 16} r={3} fill={C.metal} />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={104 + i * 6} y={y + 9} width={2.4} height={14} rx={1} fill={C.hole} />
          ))}
        </g>
      ))}
      <Rj45Jack x={212} y={40} w={18} h={15} stroke={C.console} strokeWidth={1.6} />
      <rect x={215} y={62} width={12} height={6} rx={1.5} fill={C.hole} stroke={C.console} strokeWidth={1.2} />
      <rect x={246} y={28} width={20} height={9} rx={1} fill={C.hole} stroke={C.metal} strokeWidth={1.1} />
      <rect x={249} y={30.5} width={14} height={3} fill={C.light} />
      {[290, 314].map((x) => (
        <g key={x}>
          <circle cx={x + 3} cy={35} r={1.6} fill={C.green} />
          <circle cx={x + 15} cy={35} r={1.6} fill={C.amber} opacity={0.5} />
          <Rj45Jack x={x} y={40} w={18} h={15} />
        </g>
      ))}
      {[342, 362].map((x) => (
        <rect key={x} x={x} y={38} width={16} height={19} rx={1} fill={C.hole} stroke={C.metal} strokeWidth={1.1} />
      ))}
      <circle cx={380} cy={90} r={4} fill={C.metal} />
    </g>
  ),
};

const homeRouterPanel: Panel<"home-router"> = {
  width: 400,
  height: 170,
  maxWidth: "36rem",
  shape: "wide",
  spots: {
    antennas: { x: 56, y: 6, w: 288, h: 80 },
    power: { x: 34, y: 104, w: 50, h: 32 },
    reset: { x: 96, y: 106, w: 42, h: 28 },
    wan: { x: 146, y: 104, w: 36, h: 32 },
    lan: { x: 190, y: 104, w: 126, h: 32 },
    usb: { x: 326, y: 106, w: 38, h: 28 },
  },
  art: (
    <g>
      {[70, 150, 250, 330].map((x, i) => (
        <g key={x} transform={`rotate(${[-8, -3, 3, 8][i]} ${x} 84)`}>
          <rect x={x - 6} y={10} width={12} height={74} rx={6} fill={C.edge} stroke={C.frame} strokeWidth={1.2} />
        </g>
      ))}
      {[70, 150, 250, 330].map((x) => (
        <rect key={`hinge-${x}`} x={x - 8} y={76} width={16} height={10} rx={3} fill={C.chassis} />
      ))}
      <rect x={20} y={82} width={360} height={76} rx={12} fill="#1f2a3c" stroke={C.frame} strokeWidth={1.5} />
      <circle cx={48} cy={120} r={9} fill={C.hole} stroke="#64748b" strokeWidth={1.2} />
      <circle cx={48} cy={120} r={2.5} fill={C.metal} />
      <rect x={64} y={112} width={14} height={16} rx={3} fill={C.edge} stroke="#64748b" strokeWidth={1.2} />
      <circle cx={106} cy={120} r={3.2} fill={C.hole} stroke="#64748b" strokeWidth={1.2} />
      <rect x={118} y={113} width={14} height={14} rx={7} fill={C.edge} stroke="#64748b" strokeWidth={1.2} />
      <Rj45Jack x={152} y={110} w={24} h={20} stroke="#3b82f6" strokeWidth={2.4} />
      {Array.from({ length: 4 }, (_, i) => (
        <Rj45Jack key={i} x={196 + i * 30} y={110} w={24} h={20} stroke="#eab308" strokeWidth={2.4} />
      ))}
      {[164, 208, 238, 268, 298].map((x, i) => (
        <circle key={x} cx={x} cy={100} r={1.8} fill={i === 3 ? C.frame : C.green} />
      ))}
      <rect x={332} y={114} width={26} height={11} rx={2} fill={C.hole} stroke={C.metal} strokeWidth={1.1} />
      <rect x={336} y={117} width={18} height={3} fill={C.light} />
    </g>
  ),
};

const rackPanel: Panel<"rack"> = {
  width: 240,
  height: 330,
  maxWidth: "15rem",
  shape: "tall",
  spots: {
    patch: { x: 26, y: 16, w: 190, h: 30, marker: [14, 31] },
    manager: { x: 26, y: 46, w: 190, h: 20, marker: [14, 55] },
    switch: { x: 26, y: 66, w: 190, h: 26, marker: [14, 79] },
    router: { x: 26, y: 108, w: 190, h: 26, marker: [14, 121] },
    firewall: { x: 26, y: 134, w: 190, h: 26, marker: [14, 147] },
    server: { x: 26, y: 164, w: 190, h: 100, marker: [14, 214] },
    ups: { x: 26, y: 272, w: 190, h: 48, marker: [14, 296] },
  },
  art: (
    <g>
      <rect x={8} y={4} width={224} height={322} rx={8} fill="#111827" stroke={C.edge} strokeWidth={2} />
      {[20, 214].map((x) => (
        <g key={x}>
          <rect x={x} y={14} width={6} height={302} fill="#1f2937" />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={x + 1.5} y={18 + i * 10} width={3} height={3} fill={C.hole} />
          ))}
        </g>
      ))}
      <rect x={28} y={20} width={184} height={22} rx={2} fill={C.chassis} stroke={C.frame} />
      {Array.from({ length: 20 }, (_, c) => (
        <rect key={c} x={36 + c * 7.6 + (c >= 10 ? 6 : 0)} y={27} width={5.5} height={6} rx={0.8} fill={C.hole} />
      ))}
      <rect x={28} y={46} width={184} height={18} rx={2} fill="#111827" stroke={C.edge} />
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={34 + i * 12} y={48} width={6} height={14} rx={1.5} fill="#1f2937" />
      ))}
      <rect x={28} y={68} width={184} height={22} rx={2} fill={C.chassis} stroke={C.frame} />
      {Array.from({ length: 20 }, (_, c) => {
        const x = 36 + c * 7.6 + (c >= 10 ? 6 : 0);
        return (
          <g key={c}>
            <rect x={x} y={78} width={5.5} height={6} rx={0.8} fill={C.hole} />
            <rect x={x + 1.5} y={73.5} width={2.5} height={1.6} fill={c % 3 === 2 ? C.amber : C.green} opacity={c % 4 === 3 ? 0.3 : 1} />
          </g>
        );
      })}
      <rect x={199} y={76} width={9} height={9} rx={1} fill={C.hole} stroke={C.metal} strokeWidth={0.8} />
      {["#3b82f6", "#22c55e", "#eab308", "#3b82f6", "#ef4444", "#3b82f6", "#a855f7", "#22c55e"].map((colour, i) => {
        const c = [0, 2, 3, 5, 9, 11, 14, 17][i];
        const x = 38.7 + c * 7.6 + (c >= 10 ? 6 : 0);
        return <path key={i} d={`M${x} 33 C ${x - 4} 52, ${x + 4} 62, ${x} 79`} stroke={colour} strokeWidth={2} fill="none" strokeLinecap="round" />;
      })}
      <rect x={28} y={110} width={184} height={22} rx={2} fill={C.chassis} stroke={C.frame} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={36 + i * 5} y={115} width={2} height={12} rx={1} fill={C.hole} />
      ))}
      {[134, 146, 158, 170].map((x) => (
        <rect key={x} x={x} y={117} width={9} height={8} rx={0.8} fill={C.hole} stroke={C.frame} strokeWidth={0.8} />
      ))}
      <rect x={186} y={117} width={9} height={8} rx={0.8} fill={C.hole} stroke={C.console} strokeWidth={1.1} />
      <circle cx={203} cy={121} r={2} fill={C.green} />
      <rect x={28} y={136} width={184} height={22} rx={2} fill="#2a1f1a" stroke="#b45309" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={118 + i * 13} y={143} width={9} height={8} rx={0.8} fill={C.hole} stroke={C.frame} strokeWidth={0.8} />
      ))}
      <circle cx={40} cy={147} r={2.2} fill={C.amber} />
      <circle cx={50} cy={147} r={2.2} fill={C.green} />
      {[168, 216].map((y) => (
        <g key={y}>
          <rect x={28} y={y} width={184} height={44} rx={3} fill={C.chassis} stroke={C.frame} />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <rect x={34 + i * 21} y={y + 5} width={18} height={34} rx={2} fill={C.face} stroke={C.frame} strokeWidth={0.8} />
              <circle cx={38 + i * 21} cy={y + 34} r={1.4} fill={i === 5 && y === 216 ? C.amber : C.green} />
            </g>
          ))}
          <circle cx={200} cy={y + 22} r={4} fill={C.edge} stroke={C.console} strokeWidth={1} />
        </g>
      ))}
      <rect x={28} y={276} width={184} height={40} rx={3} fill="#111827" stroke={C.frame} />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={36 + i * 7} y={282} width={3} height={28} rx={1.5} fill="#1f2937" />
      ))}
      <rect x={146} y={283} width={44} height={16} rx={2} fill="#0f766e" opacity={0.85} />
      <rect x={150} y={288} width={20} height={2} fill="#99f6e4" />
      <rect x={150} y={292} width={30} height={2} fill="#99f6e4" opacity={0.6} />
      <circle cx={156} cy={307} r={3} fill={C.edge} stroke={C.metal} strokeWidth={0.8} />
      <circle cx={168} cy={307} r={3} fill={C.edge} stroke={C.metal} strokeWidth={0.8} />
      <circle cx={200} cy={296} r={4.5} fill={C.edge} stroke={C.green} strokeWidth={1.4} />
    </g>
  ),
};

const opticsPanel: Panel<"optics"> = {
  width: 400,
  height: 160,
  maxWidth: "36rem",
  shape: "wide",
  spots: {
    sfp: { x: 24, y: 40, w: 172, h: 58 },
    lc: { x: 196, y: 50, w: 46, h: 40 },
    smf: { x: 250, y: 22, w: 140, h: 50 },
    mmf: { x: 210, y: 92, w: 180, h: 44 },
    rj45: { x: 30, y: 108, w: 120, h: 38 },
  },
  art: (
    <g>
      <rect x={30} y={50} width={150} height={40} rx={4} fill={C.light} stroke={C.metal} strokeWidth={1.4} />
      <rect x={60} y={56} width={72} height={28} rx={2} fill="#f8fafc" />
      <rect x={66} y={62} width={40} height={3} fill={C.metal} />
      <rect x={66} y={68} width={56} height={2.4} fill={C.light} />
      <rect x={66} y={73} width={30} height={2.4} fill={C.light} />
      <path d="M176 46h16v48h-16" fill="none" stroke="#2563eb" strokeWidth={3} strokeLinejoin="round" />
      <rect x={196} y={57} width={18} height={12} rx={2} fill="#2563eb" />
      <rect x={196} y={71} width={18} height={12} rx={2} fill="#2563eb" />
      <rect x={214} y={58} width={22} height={10} rx={3} fill="#1e3a8a" />
      <rect x={214} y={72} width={22} height={10} rx={3} fill="#1e3a8a" />
      <path d="M236 63 C 270 63, 280 40, 390 40" stroke="#eab308" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M236 77 C 272 77, 284 52, 390 52" stroke="#eab308" strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={214} y={110} width={16} height={11} rx={2} fill="#e5e7eb" />
      <rect x={214} y={123} width={16} height={11} rx={2} fill="#e5e7eb" />
      <rect x={230} y={111} width={18} height={9} rx={3} fill="#0e7490" />
      <rect x={230} y={124} width={18} height={9} rx={3} fill="#0e7490" />
      <path d="M248 115 C 290 115, 300 104, 390 104" stroke="#22d3ee" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M248 128 C 292 128, 304 116, 390 116" stroke="#22d3ee" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M40 114h32v24H48l-8-6z" fill="#e2e8f0" fillOpacity={0.55} stroke={C.metal} strokeWidth={1.2} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={43 + i * 3.4} y={116} width={2} height={7} fill="#d4a017" />
      ))}
      <rect x={72} y={119} width={74} height={14} rx={4} fill="#3b82f6" />
    </g>
  ),
};

export const PANELS: { [M in DeviceModel]: Panel<M> } = {
  switch: switchPanel,
  router: routerPanel,
  "home-router": homeRouterPanel,
  rack: rackPanel,
  optics: opticsPanel,
};
