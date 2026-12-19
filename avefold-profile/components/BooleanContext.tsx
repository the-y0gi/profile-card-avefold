"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import {
  SYMBOL_MODES,
  TOPOLOGY_META,
  type SymbolMeta,
  type SymbolMode,
  type TopologyMode,
} from "@/lib/booleanSimulation";

interface BooleanContextValue {
  symbolMode: SymbolMode;
  setSymbolMode: (mode: SymbolMode) => void;
  symbols: SymbolMeta;
  topology: TopologyMode;
  setTopology: (topology: TopologyMode) => void;
  topologyLabel: string;
  paused: boolean;
  setPaused: (paused: boolean) => void;
  togglePaused: () => void;
  reducedMotion: boolean;
  theme: "dark" | "light";
}

const BooleanContext = createContext<BooleanContextValue | null>(null);

function subscribeMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getTheme(): "dark" | "light" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerTheme(): "dark" | "light" {
  return "dark";
}

/**
 * Provides shared matrix symbol mode (GATES, BITS, FLUX), stack topology
 * (REACT, NODE, MONGO), pause state, theme, and reduced-motion preferences.
 */
export function BooleanProvider({ children }: { children: ReactNode }) {
  const [symbolMode, setSymbolMode] = useState<SymbolMode>("gates");
  const [topology, setTopology] = useState<TopologyMode>("react");
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, getReducedMotion, () => false);
  const theme = useSyncExternalStore<"dark" | "light">(subscribeTheme, getTheme, getServerTheme);

  const value = useMemo<BooleanContextValue>(
    () => ({
      symbolMode,
      setSymbolMode,
      symbols: SYMBOL_MODES[symbolMode],
      topology,
      setTopology,
      topologyLabel: TOPOLOGY_META[topology].label,
      paused,
      setPaused,
      togglePaused: () => setPaused((prev) => !prev),
      reducedMotion,
      theme,
    }),
    [symbolMode, topology, paused, reducedMotion, theme],
  );

  return <BooleanContext.Provider value={value}>{children}</BooleanContext.Provider>;
}

/**
 * Returns the shared matrix state from BooleanProvider.
 */
export function useBooleanSystem(): BooleanContextValue {
  const ctx = useContext(BooleanContext);
  if (!ctx) {
    throw new Error("useBooleanSystem must be used inside BooleanProvider.");
  }
  return ctx;
}
