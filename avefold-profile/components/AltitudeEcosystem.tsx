"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Network, SquareTerminal, Waves, ZoomIn } from "lucide-react";
import { useBooleanSystem } from "@/components/BooleanContext";
import BooleanScrambleText from "@/components/BooleanScrambleText";
import {
  SYMBOL_MODES,
  TOPOLOGY_META,
  TOPOLOGY_ORDER,
  advanceFieldPhysics,
  createMatrixBuffers,
  getMatrixPalette,
  renderBooleanGrid,
  spawnWave,
  stepBooleanGrid,
  type MatrixBuffers,
  type TopologyMode,
  type WavePulse,
} from "@/lib/booleanSimulation";

type ScalePreset = "auto" | "1x" | "2x" | "4x";
const SCALE_ORDER: ScalePreset[] = ["auto", "1x", "2x", "4x"];

const TOPOLOGY_DESCRIPTIONS: Record<TopologyMode, string> = {
  react: "Balanced component lattice — local cohesion mirrors declarative UI state trees.",
  node: "Bidirectional event channels — packets stream across alternating worker lanes.",
  mongo: "Clustered shard islands — organic persistence pools continuously rebalance.",
};

function cellSizeFromScale(preset: ScalePreset, scrollProgress: number): number {
  if (preset === "1x") return 38;
  if (preset === "2x") return 22;
  if (preset === "4x") return 13;
  const bell = Math.sin(Math.PI * Math.max(0, Math.min(1, scrollProgress)));
  return 36 - bell * 22;
}

/**
 * Architectural split console & framed matrix monitor ("Live Architecture")
 * with interactive topology switches, resolution presets, and coordinate telemetry.
 */
export default function AltitudeEcosystem() {
  const { symbolMode, topology, setTopology, paused, reducedMotion, theme } = useBooleanSystem();
  const [scalePreset, setScalePreset] = useState<ScalePreset>("auto");
  const [telemetry, setTelemetry] = useState({ zoom: "1×", density: "50%", coords: "-- : --" });

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buffersRef = useRef<MatrixBuffers | null>(null);
  const wavesRef = useRef<WavePulse[]>([]);
  const dimsRef = useRef({ width: 0, height: 0, cols: 0, rows: 0, dpr: 1 });
  const cellSizeRef = useRef(34);
  const pointerCoordRef = useRef("-- : --");
  const fontRef = useRef("monospace");

  const stateRef = useRef({ symbolMode, topology, paused, reducedMotion, theme, scalePreset });

  useEffect(() => {
    stateRef.current = { symbolMode, topology, paused, reducedMotion, theme, scalePreset };
  }, [symbolMode, topology, paused, reducedMotion, theme, scalePreset]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const computedFont = getComputedStyle(document.body).getPropertyValue("--font-technical").trim();
    fontRef.current = computedFont ? `${computedFont}, monospace` : "monospace";

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const minCell = 13;
      const cols = Math.max(20, Math.ceil(width / minCell) + 4);
      const rows = Math.max(16, Math.ceil(height / minCell) + 4);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      if (
        !buffersRef.current ||
        dimsRef.current.cols !== cols ||
        dimsRef.current.rows !== rows
      ) {
        buffersRef.current = createMatrixBuffers(cols, rows, 89, null, 0, 0, 0.25);
      }
      dimsRef.current = { width, height, cols, rows, dpr };
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(stage);

    let rafId = 0;
    let lastTime = performance.now();
    let stepAccum = 0;
    let telemetryAccum = 0;
    let tick = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const {
        symbolMode: curSymbolMode,
        topology: curTopology,
        paused: isPaused,
        reducedMotion: isReduced,
        theme: curTheme,
        scalePreset: curPreset,
      } = stateRef.current;

      const { width, height, cols, rows, dpr } = dimsRef.current;
      const buffers = buffersRef.current;

      const rect = stage.getBoundingClientRect();
      const viewHeight = window.innerHeight || 800;
      const scrollProgress = Math.max(
        0,
        Math.min(1, (viewHeight - rect.top) / (viewHeight + rect.height)),
      );

      const targetCellSize =
        isReduced && curPreset === "auto"
          ? 20
          : cellSizeFromScale(curPreset, scrollProgress);

      cellSizeRef.current += (targetCellSize - cellSizeRef.current) * Math.min(1, dt * 8);
      const cellSize = cellSizeRef.current;

      if (buffers) {
        const { grid, nextGrid, energy, flash } = buffers;
        if (!isPaused && !isReduced) {
          stepAccum += dt;
          const stepInterval = curTopology === "node" ? 0.12 : 0.15;
          if (stepAccum >= stepInterval) {
            stepAccum = 0;
            tick += 1;
            stepBooleanGrid(grid, nextGrid, cols, rows, tick, curTopology);
          }
        }

        const originX = width * 0.5 - cols * 0.5 * cellSize;
        const originY = height * 0.5 - rows * 0.5 * cellSize;

        advanceFieldPhysics(
          wavesRef.current,
          grid,
          energy,
          flash,
          cols,
          rows,
          cellSize,
          originX,
          originY,
          dt,
          isReduced,
        );

        telemetryAccum += dt;
        if (telemetryAccum >= 0.25) {
          telemetryAccum = 0;
          let activeCount = 0;
          for (let i = 0; i < grid.length; i += 1) activeCount += grid[i];
          const densityPct = grid.length > 0 ? Math.round((activeCount / grid.length) * 100) : 0;
          const factor = Math.max(1, Math.round(38 / Math.max(13, cellSize)));
          setTelemetry({
            zoom: `${factor}×`,
            density: `${densityPct}%`,
            coords: pointerCoordRef.current,
          });
        }

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          renderBooleanGrid(ctx, {
            grid,
            energy,
            flash,
            cols,
            rows,
            width,
            height,
            cellSize,
            originX,
            originY,
            symbolMode: curSymbolMode,
            palette: getMatrixPalette(curTheme, false),
            fontFamily: fontRef.current,
          });
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  function fireStageWave(clientX?: number, clientY?: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = clientX !== undefined ? clientX - rect.left : rect.width * 0.5;
    const y = clientY !== undefined ? clientY - rect.top : rect.height * 0.5;
    spawnWave(wavesRef.current, x, y, rect.width, rect.height);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const stage = stageRef.current;
    const buffers = buffersRef.current;
    if (!stage || !buffers) return;

    const rect = stage.getBoundingClientRect();
    const { cols, rows } = dimsRef.current;
    const cellSize = cellSizeRef.current;
    const originX = rect.width * 0.5 - cols * 0.5 * cellSize;
    const originY = rect.height * 0.5 - rows * 0.5 * cellSize;

    const col = Math.floor((event.clientX - rect.left - originX) / cellSize);
    const row = Math.floor((event.clientY - rect.top - originY) / cellSize);
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      pointerCoordRef.current = `${String(col).padStart(2, "0")} : ${String(row).padStart(2, "0")}`;
      if (!reducedMotion) {
        buffers.flash[row * cols + col] = Math.max(buffers.flash[row * cols + col], 0.55);
      }
    }
  }

  return (
    <section className="system-section" aria-labelledby="system-title">
      <div className="section-kicker">
        <span className="kicker-with-badge">
          <span className="boolean-badge">02</span>
          <span>LIVE ARCHITECTURE</span>
        </span>
        <span>INTERACTIVE SYSTEM CONSOLE</span>
      </div>

      <div className="system-split">
        <div className="system-console">
          <h2 id="system-title">
            <BooleanScrambleText
              text="Systems engineered to adapt under load."
              highlight="adapt under load."
            />
          </h2>

          <p className="system-lead">{TOPOLOGY_DESCRIPTIONS[topology]}</p>

          <div className="system-controls-panel">
            <div className="system-control-group">
              <span className="system-control-label">
                <Network size={12} strokeWidth={1.7} aria-hidden="true" />
                <span>ACTIVE TOPOLOGY</span>
              </span>
              <div className="system-chip-row" role="group" aria-label="Architecture topology">
                {TOPOLOGY_ORDER.map((item) => {
                  const active = topology === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      className={`system-chip${active ? " is-active" : ""}`}
                      onClick={() => {
                        setTopology(item);
                        fireStageWave();
                      }}
                      aria-pressed={active}
                    >
                      {TOPOLOGY_META[item].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="system-control-group">
              <span className="system-control-label">
                <ZoomIn size={12} strokeWidth={1.7} aria-hidden="true" />
                <span>RESOLUTION SCALE</span>
              </span>
              <div className="system-chip-row" role="group" aria-label="Matrix zoom resolution">
                {SCALE_ORDER.map((preset) => {
                  const active = scalePreset === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      className={`system-chip${active ? " is-active" : ""}`}
                      onClick={() => setScalePreset(preset)}
                      aria-pressed={active}
                    >
                      {preset === "auto" ? `AUTO (${telemetry.zoom})` : preset.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="system-metrics-bar">
              <div>
                <span>GLYPH LAYER</span>
                <strong>{SYMBOL_MODES[symbolMode].label}</strong>
              </div>
              <div>
                <span>ACTIVE LOAD</span>
                <strong>{telemetry.density}</strong>
              </div>
              <div>
                <span>NODE CURSOR</span>
                <strong>{telemetry.coords}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="system-monitor">
          <div className="system-monitor__bar">
            <span className="system-monitor__title">
              <SquareTerminal size={12} strokeWidth={1.7} aria-hidden="true" />
              <span>SYS://MATRIX · {TOPOLOGY_META[topology].label}</span>
            </span>
            <button
              type="button"
              className="system-pulse-link"
              onClick={() => fireStageWave()}
            >
              <Waves size={11} strokeWidth={1.8} aria-hidden="true" />
              <span>DISPATCH SIGNAL</span>
            </button>
          </div>

          <div
            ref={stageRef}
            className="system-monitor__stage"
            onClick={(event) => fireStageWave(event.clientX, event.clientY)}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => {
              pointerCoordRef.current = "-- : --";
            }}
          >
            <canvas ref={canvasRef} className="system-monitor__canvas" aria-hidden="true" />
          </div>

          <div className="system-monitor__footer">
            <span>CLICK ANY CELL TO PROPAGATE SHOCKWAVE</span>
            <span>ZOOM {scalePreset === "auto" ? telemetry.zoom : scalePreset.toUpperCase()}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
