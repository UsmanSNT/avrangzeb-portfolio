"use client";

import type { Visual } from "@/content/network-courses";
import { useCourse } from "../CourseProvider";
import { CompareVisual, PacketVisual, StackVisual } from "./BasicVisuals";
import { BitsVisual } from "./BitsVisual";
import { DeviceVisual } from "./DeviceVisual";
import { EncapVisual } from "./EncapVisual";
import { FlowVisual } from "./FlowVisual";
import { HeaderVisual } from "./HeaderVisual";
import { PinoutVisual } from "./PinoutVisual";
import { SequenceVisual } from "./SequenceVisual";
import { TimelineVisual } from "./TimelineVisual";
import { TopologyVisual } from "./TopologyVisual";

/** Kinds that move on their own (and carry playback controls). */
const ANIMATED: ReadonlySet<Visual["kind"]> = new Set(["flow", "sequence", "encap", "bits", "timeline", "device"]);

function VisualBody({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case "stack":
      return <StackVisual {...visual} />;
    case "sequence":
      return <SequenceVisual {...visual} />;
    case "topology":
      return <TopologyVisual {...visual} />;
    case "packet":
      return <PacketVisual {...visual} />;
    case "flow":
      return <FlowVisual visual={visual} />;
    case "encap":
      return <EncapVisual {...visual} />;
    case "header":
      return <HeaderVisual {...visual} />;
    case "bits":
      return <BitsVisual {...visual} />;
    case "compare":
      return <CompareVisual {...visual} />;
    case "pinout":
      return <PinoutVisual {...visual} />;
    case "timeline":
      return <TimelineVisual {...visual} />;
    case "device":
      return <DeviceVisual visual={visual} />;
  }
}

/** Frame shared by every diagram inside a lesson step. */
export function VisualBlock({ visual }: { visual: Visual }) {
  const t = useCourse().copy.visuals;
  return (
    <div className="relative rounded-2xl border border-line bg-background/60 px-3 pb-4 pt-5 sm:p-5">
      {ANIMATED.has(visual.kind) && (
        <span className="absolute -top-2.5 left-4 rounded-md border border-accent-cyan/40 bg-background px-1.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-cyan-text">
          {t.animationBadge}
        </span>
      )}
      <VisualBody visual={visual} />
    </div>
  );
}
