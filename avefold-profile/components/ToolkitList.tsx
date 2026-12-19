"use client";

import { useState } from "react";
import { Component as ComponentIcon, Database, Server } from "lucide-react";
import { useBooleanSystem } from "@/components/BooleanContext";
import BooleanScrambleText from "@/components/BooleanScrambleText";
import type { TopologyMode } from "@/lib/booleanSimulation";

interface StackItem {
  index: string;
  topology: TopologyMode;
  name: string;
  note: string;
  detail: string;
}

const STACK_ITEMS: StackItem[] = [
  {
    index: "01",
    topology: "react",
    name: "React.js",
    note: "Interfaces / systems",
    detail:
      "Component architectures with predictable state transitions, fluid Canvas/DOM motion, and accessible semantics.",
  },
  {
    index: "02",
    topology: "node",
    name: "Node.js",
    note: "Logic / infrastructure",
    detail:
      "Event-driven APIs, streaming pipelines, and reliable backend orchestration built to handle real-world load.",
  },
  {
    index: "03",
    topology: "mongo",
    name: "MongoDB",
    note: "Data / persistence",
    detail:
      "Flexible document schemas, indexed aggregations, and clean persistence layers tuned for fast iteration.",
  },
];

function renderStackIcon(topology: TopologyMode) {
  if (topology === "react") return <ComponentIcon size={16} strokeWidth={1.6} aria-hidden="true" />;
  if (topology === "node") return <Server size={16} strokeWidth={1.6} aria-hidden="true" />;
  return <Database size={16} strokeWidth={1.6} aria-hidden="true" />;
}

/**
 * Interactive toolkit section whose rows synchronize with the live simulation
 * topology (REACT, NODE, MONGO) and pair each skill with its domain icon.
 */
export default function ToolkitList() {
  const { symbols, topology, setTopology } = useBooleanSystem();
  const [activeIndex, setActiveIndex] = useState<string>("01");

  return (
    <ul className="stack-list">
      {STACK_ITEMS.map((item) => {
        const isOpen = activeIndex === item.index;
        const isActiveTopology = topology === item.topology;
        return (
          <li key={item.index} className={isOpen ? "is-open" : undefined}>
            <button
              type="button"
              className="stack-row-trigger"
              onClick={() => {
                setActiveIndex(isOpen ? "" : item.index);
                setTopology(item.topology);
              }}
              aria-expanded={isOpen}
            >
              <span className="stack-index">
                <span className="boolean-badge boolean-badge--sm">{item.index}</span>
              </span>
              <span className="stack-name">
                <span className={`stack-icon${isOpen || isActiveTopology ? " is-active" : ""}`}>
                  {renderStackIcon(item.topology)}
                </span>
                <BooleanScrambleText text={item.name} durationMs={520} />
              </span>
              <span className="stack-note">
                {item.note}
                {isActiveTopology ? <span className="stack-live-tag"> · LIVE</span> : null}
              </span>
              <span className="stack-symbol" aria-hidden="true">
                {isOpen ? symbols.on : symbols.off}
              </span>
            </button>
            {isOpen ? <p className="stack-detail">{item.detail}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}
