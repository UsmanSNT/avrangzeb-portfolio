"use client";

import { useReducedMotion } from "framer-motion";
import type { Visual } from "@/content/network-courses";
import { Scene, useElementWidth, type PlacedNode } from "./Scene";

type TopologyData = Extract<Visual, { kind: "topology" }>;
type TopologyNode = TopologyData["nodes"][number];

/** Breadth-first rows starting from the internet (or the end of a chain, or the busiest device). */
function computeLevels(nodes: readonly TopologyNode[], links: TopologyData["links"]) {
  const degree = new Map(nodes.map((node) => [node.id, 0]));
  links.forEach(([a, b]) => {
    degree.set(a, (degree.get(a) ?? 0) + 1);
    degree.set(b, (degree.get(b) ?? 0) + 1);
  });
  const isChain = links.length === nodes.length - 1 && nodes.every((node) => (degree.get(node.id) ?? 0) <= 2);
  const root =
    nodes.find((node) => node.icon === "cloud") ??
    (isChain ? nodes.find((node) => degree.get(node.id) === 1) : undefined) ??
    [...nodes].sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0))[0];

  const level = new Map<string, number>([[root.id, 0]]);
  const queue = [root.id];
  while (queue.length) {
    const current = queue.shift() as string;
    links.forEach(([a, b]) => {
      const other = a === current ? b : b === current ? a : null;
      if (other && !level.has(other)) {
        level.set(other, (level.get(current) ?? 0) + 1);
        queue.push(other);
      }
    });
  }
  return level;
}

export function TopologyVisual({ nodes, links }: TopologyData) {
  const reduceMotion = useReducedMotion() ?? false;
  const [measureRef, width] = useElementWidth();
  const levels = computeLevels(nodes, links);
  const rows = new Map<number, TopologyNode[]>();
  nodes.forEach((node) => {
    const level = levels.get(node.id) ?? 0;
    rows.set(level, [...(rows.get(level) ?? []), node]);
  });
  const placed: PlacedNode[] = [];
  rows.forEach((rowNodes, row) =>
    rowNodes.forEach((node, i) =>
      placed.push({ id: node.id, label: node.label, device: node.icon, sub: node.sub, x: (i + 0.5) / rowNodes.length, row, slot: 1 / rowNodes.length }),
    ),
  );

  return (
    <div ref={measureRef} className="mx-auto w-full max-w-lg">
      {width > 0 ? (
        <Scene nodes={placed} links={links.map(([a, b]) => ({ a, b }))} width={width} reveal reduceMotion={reduceMotion} />
      ) : (
        <div className="h-40" />
      )}
    </div>
  );
}
