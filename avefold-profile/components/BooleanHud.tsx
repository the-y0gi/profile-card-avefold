"use client";

import { Pause, Play } from "lucide-react";
import { useBooleanSystem } from "@/components/BooleanContext";
import { SYMBOL_MODES, SYMBOL_MODE_ORDER } from "@/lib/booleanSimulation";

/**
 * Top-bar HUD controls for switching matrix glyph modes (GATES, BITS, FLUX)
 * and holding or running the live simulation.
 */
export default function BooleanHud() {
  const { symbolMode, setSymbolMode, paused, togglePaused } = useBooleanSystem();

  return (
    <div className="boolean-hud" role="group" aria-label="Matrix visualization controls">
      <div className="boolean-hud__modes" role="group" aria-label="Matrix glyph mode">
        {SYMBOL_MODE_ORDER.map((mode) => {
          const item = SYMBOL_MODES[mode];
          const active = symbolMode === mode;
          return (
            <button
              key={mode}
              type="button"
              className={`boolean-pill${active ? " is-active" : ""}`}
              onClick={() => setSymbolMode(mode)}
              aria-pressed={active}
              title={`Switch glyph layer to ${item.label}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={`boolean-pill boolean-pill--pause${paused ? " is-active" : ""}`}
        onClick={togglePaused}
        aria-pressed={paused}
        aria-label={paused ? "Resume matrix simulation" : "Hold matrix simulation"}
      >
        {paused ? (
          <Play size={9} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <Pause size={9} strokeWidth={2.2} aria-hidden="true" />
        )}
        <span>{paused ? "RUN" : "HOLD"}</span>
      </button>
    </div>
  );
}
