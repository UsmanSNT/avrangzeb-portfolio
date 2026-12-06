import type { DeviceKind, Tone } from "@/content/network-courses";
import { toneClass } from "./tones";

/** Colour each kind of device gets unless a diagram overrides it. */
export const deviceTone: Record<DeviceKind, Tone> = {
  host: "blue",
  pc: "blue",
  laptop: "blue",
  phone: "blue",
  server: "green",
  printer: "blue",
  ipphone: "blue",
  camera: "blue",
  attacker: "red",
  hub: "muted",
  switch: "cyan",
  l3switch: "cyan",
  router: "cyan",
  homerouter: "cyan",
  firewall: "amber",
  ap: "cyan",
  cloud: "violet",
};

type GlyphProps = { tint: string };

const body = "fill-card";

function Pc({ tint }: GlyphProps) {
  return (
    <>
      <rect x="7" y="8" width="34" height="23" rx="2.5" className={body} />
      <rect x="10" y="11" width="28" height="17" rx="1" className={tint} fillOpacity={0.18} stroke="none" />
      <path d="M13 15h11M13 19h15M13 23h8" strokeWidth={1.2} opacity={0.55} />
      <path d="M21 31l-1 6h8l-1-6M16 38.5h16" />
    </>
  );
}

function Laptop({ tint, warning }: GlyphProps & { warning?: boolean }) {
  return (
    <>
      <rect x="10" y="10" width="28" height="19" rx="2" className={body} />
      <rect x="12.5" y="12.5" width="23" height="14" rx="1" className={tint} fillOpacity={0.18} stroke="none" />
      {warning ? (
        <path d="M24 15.5l4.5 8h-9zM24 19v1.8" strokeWidth={1.3} />
      ) : (
        <path d="M15.5 16.5h9M15.5 20h13" strokeWidth={1.2} opacity={0.55} />
      )}
      <path d="M5 33h38l-2.5 4.5h-33z" className={body} />
      <path d="M21 35.2h6" strokeWidth={1.2} />
    </>
  );
}

function Phone({ tint }: GlyphProps) {
  return (
    <>
      <rect x="15" y="6" width="18" height="36" rx="4" className={body} />
      <rect x="17.5" y="10" width="13" height="24.5" rx="1.5" className={tint} fillOpacity={0.18} stroke="none" />
      <path d="M21.5 38.3h5" />
    </>
  );
}

function Server({ tint }: GlyphProps) {
  return (
    <>
      {[7, 19, 31].map((y) => (
        <g key={y}>
          <rect x="9" y={y} width="30" height="10" rx="2" className={body} />
          <circle cx="14" cy={y + 5} r="1.5" className={tint} fillOpacity={1} stroke="none" />
          <path d={`M20 ${y + 3.5}h14M20 ${y + 6.5}h10`} strokeWidth={1.1} opacity={0.6} />
        </g>
      ))}
    </>
  );
}

function Printer({ tint }: GlyphProps) {
  return (
    <>
      <path d="M14 17V8h20v9" className={body} />
      <rect x="7" y="17" width="34" height="15" rx="3" className={body} />
      <path d="M14 29v10h20V29z" className={body} />
      <path d="M18 33h12M18 36h8" strokeWidth={1.1} opacity={0.6} />
      <circle cx="35" cy="22" r="1.5" className={tint} fillOpacity={1} stroke="none" />
    </>
  );
}

function IpPhone({ tint }: GlyphProps) {
  return (
    <>
      <rect x="7" y="9" width="8" height="30" rx="4" className={body} />
      <rect x="17" y="12" width="24" height="27" rx="3" className={body} />
      <rect x="20" y="15" width="18" height="7" rx="1" className={tint} fillOpacity={0.2} stroke="none" />
      {[25.5, 30, 34.5].map((y) =>
        [23, 29, 35].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" className="fill-current" stroke="none" />),
      )}
    </>
  );
}

function Camera({ tint }: GlyphProps) {
  return (
    <>
      <path d="M6 13h28l6 4v8l-6 4H6z" className={body} />
      <circle cx="33" cy="21" r="3.2" className={tint} fillOpacity={0.35} />
      <path d="M17 29v6M10 38h14" />
      <circle cx="10.5" cy="17.5" r="1.2" className="fill-accent-red" stroke="none" />
    </>
  );
}

function Hub({ tint }: GlyphProps) {
  return (
    <>
      <rect x="4" y="18" width="40" height="13" rx="2.5" className={body} />
      {[9, 15, 21, 27, 33].map((x) => (
        <rect key={x} x={x} y="22.5" width="4" height="4" rx="0.6" strokeWidth={1.1} />
      ))}
      <circle cx="39.5" cy="24.5" r="1.4" className={tint} fillOpacity={1} stroke="none" />
    </>
  );
}

function Switch({ tint, layer3 }: GlyphProps & { layer3?: boolean }) {
  return (
    <>
      <path d="M9 12h30l5 6H4z" className={tint} fillOpacity={0.16} />
      <rect x="4" y="18" width="40" height="15" rx="2" className={body} />
      <path d="M13 14.2h9m-2-1.6 2 1.6-2 1.6M35 16.2h-9m2-1.6-2 1.6 2 1.6" strokeWidth={1.2} />
      {[8.5, 13.5, 18.5, 23.5, 28.5, 33.5].map((x) => (
        <rect key={x} x={x} y="22" width="3.6" height="3.4" rx="0.5" strokeWidth={1} />
      ))}
      {[10.3, 15.3, 20.3, 25.3, 30.3, 35.3].map((x) => (
        <circle key={x} cx={x} cy="29" r="0.9" className="fill-accent-green" stroke="none" />
      ))}
      <rect x="39" y="22" width="2.6" height="7" rx="0.5" strokeWidth={1} />
      {layer3 && (
        <g>
          <circle cx="38.5" cy="9.5" r="6.5" className={body} />
          <path d="M34.8 9.5h7.4M38.5 5.8v7.4" strokeWidth={1.2} />
        </g>
      )}
    </>
  );
}

function Router({ tint }: GlyphProps) {
  return (
    <>
      <path d="M7 18v11a17 6 0 0 0 34 0V18" className={body} />
      <ellipse cx="24" cy="18" rx="17" ry="6" className={tint} fillOpacity={0.2} />
      <path
        d="M12 18h7m-2-1.6 2 1.6-2 1.6M36 18h-7m2-1.6-2 1.6 2 1.6M24 16.5v-3.6m-1.5 1.6 1.5-1.6 1.5 1.6M24 19.5v3.6m-1.5-1.6 1.5 1.6 1.5-1.6"
        strokeWidth={1.2}
      />
      {[17, 22, 27].map((x) => (
        <circle key={x} cx={x} cy="30" r="0.9" className="fill-accent-green" stroke="none" />
      ))}
    </>
  );
}

function HomeRouter({ tint }: GlyphProps) {
  return (
    <>
      <path d="M12 23 9 8M36 23l3-15" strokeWidth={2.2} />
      <path d="M19.5 16a6.5 6.5 0 0 1 9 0M21.8 18.5a3.2 3.2 0 0 1 4.4 0" strokeWidth={1.3} />
      <rect x="6" y="23" width="36" height="12" rx="3" className={body} />
      {[12, 17, 22, 27].map((x) => (
        <circle key={x} cx={x} cy="29" r="1.1" className="fill-accent-green" stroke="none" />
      ))}
      <circle cx="35" cy="29" r="1.1" className={tint} fillOpacity={1} stroke="none" />
    </>
  );
}

function Firewall({ tint }: GlyphProps) {
  return (
    <>
      <rect x="6" y="10" width="36" height="28" rx="2" className={tint} fillOpacity={0.18} />
      <path
        d="M6 17h36M6 24h36M6 31h36M18 10v7M30 10v7M12 17v7M24 17v7M36 17v7M18 24v7M30 24v7M12 31v7M24 31v7M36 31v7"
        strokeWidth={1.2}
      />
    </>
  );
}

function AccessPoint({ tint }: GlyphProps) {
  return (
    <>
      <path d="M13 17.5a16 16 0 0 1 22 0M16.5 21.5a10.5 10.5 0 0 1 15 0M20 25.3a5 5 0 0 1 8 0" strokeWidth={1.4} />
      <path d="M9 31v2.5a15 5 0 0 0 30 0V31" className={body} />
      <ellipse cx="24" cy="31" rx="15" ry="5" className={tint} fillOpacity={0.2} />
      <circle cx="24" cy="31" r="1.2" className="fill-accent-green" stroke="none" />
    </>
  );
}

function Cloud({ tint }: GlyphProps) {
  return (
    <>
      <path d="M14 35a8 8 0 0 1-1-15.9 11 11 0 0 1 21-3A9 9 0 0 1 35 35z" className={tint} fillOpacity={0.18} />
      <path d="M17 27h14M20 31h8" strokeWidth={1.1} opacity={0.5} />
    </>
  );
}

/** Line drawing of a network device, 48×48 units, coloured by the surrounding text colour. */
export function DeviceGlyph({ kind, tone, className }: { kind: DeviceKind; tone?: Tone; className?: string }) {
  const tint = toneClass[tone ?? deviceTone[kind]].fill;
  const glyph = (() => {
    switch (kind) {
      case "host":
      case "pc":
        return <Pc tint={tint} />;
      case "laptop":
        return <Laptop tint={tint} />;
      case "attacker":
        return <Laptop tint={tint} warning />;
      case "phone":
        return <Phone tint={tint} />;
      case "server":
        return <Server tint={tint} />;
      case "printer":
        return <Printer tint={tint} />;
      case "ipphone":
        return <IpPhone tint={tint} />;
      case "camera":
        return <Camera tint={tint} />;
      case "hub":
        return <Hub tint={tint} />;
      case "switch":
        return <Switch tint={tint} />;
      case "l3switch":
        return <Switch tint={tint} layer3 />;
      case "router":
        return <Router tint={tint} />;
      case "homerouter":
        return <HomeRouter tint={tint} />;
      case "firewall":
        return <Firewall tint={tint} />;
      case "ap":
        return <AccessPoint tint={tint} />;
      case "cloud":
        return <Cloud tint={tint} />;
    }
  })();
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {glyph}
    </svg>
  );
}
