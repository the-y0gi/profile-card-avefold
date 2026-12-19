"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { ArrowDown, Waves } from "lucide-react";
import { useBooleanSystem } from "@/components/BooleanContext";
import SocialLinks from "@/components/SocialLinks";
import {
  TOPOLOGY_META,
  TOPOLOGY_ORDER,
  advanceFieldPhysics,
  createMatrixBuffers,
  getMatrixPalette,
  renderBooleanGrid,
  spawnWave,
  stepBooleanGrid,
  type MatrixBuffers,
  type WavePulse,
} from "@/lib/booleanSimulation";

/**
 * Full-bleed interactive hero driven by a smooth kinetic matrix, octagonal
 * shockwaves, stack-linked topologies, and live color-inverting typography.
 */
export default function BooleanHero() {
  const { symbolMode, topology, setTopology, paused, reducedMotion, theme } = useBooleanSystem();
  const [telemetry, setTelemetry] = useState("MATRIX · LIVE");

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wavesRef = useRef<WavePulse[]>([]);
  const buffersRef = useRef<MatrixBuffers | null>(null);
  const dimsRef = useRef({ width: 0, height: 0, cols: 0, rows: 0, cellSize: 46, dpr: 1 });
  const fontRef = useRef("monospace");

  const stateRef = useRef({ symbolMode, topology, paused, reducedMotion, theme });

  useEffect(() => {
    stateRef.current = { symbolMode, topology, paused, reducedMotion, theme };
  }, [symbolMode, topology, paused, reducedMotion, theme]);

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
      const cellSize = width < 640 ? 34 : width < 1024 ? 42 : 48;
      const cols = Math.max(4, Math.ceil(width / cellSize));
      const rows = Math.max(4, Math.ceil(height / cellSize));

      const prev = dimsRef.current;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      buffersRef.current = createMatrixBuffers(
        cols,
        rows,
        31,
        buffersRef.current?.grid,
        prev.cols,
        prev.rows,
      );
      dimsRef.current = { width, height, cols, rows, cellSize, dpr };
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
      } = stateRef.current;

      const { width, height, cols, rows, cellSize, dpr } = dimsRef.current;
      const buffers = buffersRef.current;

      if (buffers) {
        const { grid, nextGrid, energy, flash } = buffers;
        if (!isPaused && !isReduced) {
          stepAccum += dt;
          const stepInterval = curTopology === "node" ? 0.13 : 0.16;
          if (stepAccum >= stepInterval) {
            stepAccum = 0;
            tick += 1;
            stepBooleanGrid(grid, nextGrid, cols, rows, tick, curTopology);
          }
        }

        advanceFieldPhysics(
          wavesRef.current,
          grid,
          energy,
          flash,
          cols,
          rows,
          cellSize,
          0,
          0,
          dt,
          isReduced,
        );

        telemetryAccum += dt;
        if (telemetryAccum >= 0.45) {
          telemetryAccum = 0;
          let activeCount = 0;
          for (let i = 0; i < grid.length; i += 1) activeCount += grid[i];
          const density = grid.length > 0 ? Math.round((activeCount / grid.length) * 100) : 0;
          setTelemetry(`${cols}×${rows} · ${density}% ACTIVE`);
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
            originX: 0,
            originY: 0,
            symbolMode: curSymbolMode,
            palette: getMatrixPalette(curTheme, curTheme === "light"),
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

  function triggerPulse(clientX?: number, clientY?: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = clientX !== undefined ? clientX - rect.left : rect.width * 0.56;
    const y = clientY !== undefined ? clientY - rect.top : rect.height * 0.44;
    spawnWave(wavesRef.current, x, y, rect.width, rect.height);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (reducedMotion || !stageRef.current || !buffersRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const { cols, rows, cellSize } = dimsRef.current;
    const col = Math.floor((event.clientX - rect.left) / cellSize);
    const row = Math.floor((event.clientY - rect.top) / cellSize);
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      const idx = row * cols + col;
      buffersRef.current.flash[idx] = Math.max(buffersRef.current.flash[idx], 0.48);
    }
  }

  return (
    <section
      className="hero boolean-hero"
      id="home"
      aria-labelledby="hero-title"
      onClick={(event) => triggerPulse(event.clientX, event.clientY)}
      onPointerMove={handlePointerMove}
    >
      <div
        ref={stageRef}
        className={`boolean-stage${theme === "light" ? " boolean-stage--invert" : ""}`}
      >
        <canvas ref={canvasRef} className="boolean-canvas" aria-hidden="true" />
        <div className="boolean-title-wrap">
          <h1 id="hero-title" className="boolean-title">
            Yogesh
            <br />
            <span>Gadhewal</span>
            <sup>®</sup>
          </h1>
        </div>
      </div>

      <div className="hero-meta boolean-plate-row" onClick={(e) => e.stopPropagation()}>
        <span className="boolean-plate">
          <span className="status-dot" /> INDEPENDENT DEVELOPER
        </span>
        <span className="boolean-plate">{telemetry}</span>
      </div>

      <div className="hero-eyebrow-wrap">
        <p className="eyebrow boolean-plate">A DEVELOPER IN THE DETAILS</p>
      </div>

      <div className="hero-bottom-deck">
        <div className="hero-caption-card boolean-plate" onClick={(e) => e.stopPropagation()}>
          <div className="topology-bar" role="group" aria-label="Simulation topology preset">
            <span className="topology-label">TOPOLOGY</span>
            <div className="topology-pills">
              {TOPOLOGY_ORDER.map((item) => {
                const active = topology === item;
                return (
                  <button
                    key={item}
                    type="button"
                    className={`topology-pill${active ? " is-active" : ""}`}
                    onClick={() => {
                      setTopology(item);
                      triggerPulse();
                    }}
                    aria-pressed={active}
                  >
                    {TOPOLOGY_META[item].label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="hero-caption-copy">
            Full Stack Developer — crafting resilient React interfaces, Node.js systems, and
            MongoDB data architectures.
          </p>

          <div className="hero-caption-actions">
            <button
              type="button"
              className="wave-trigger-btn"
              onClick={() => triggerPulse()}
            >
              <Waves size={12} strokeWidth={1.8} aria-hidden="true" />
              <span>INJECT SHOCKWAVE</span>
            </button>
            <a className="scroll-link" href="#profile" aria-label="Scroll to personal profile card">
              <span>VIEW PROFILE</span>
              <ArrowDown size={14} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </div>

          <div className="hero-social-row">
            <SocialLinks ids={["github", "linkedin", "portfolio"]} variant="inline" />
          </div>
        </div>
      </div>

      <div className="hero-footer boolean-plate-row" aria-hidden="true">
        <span className="boolean-plate">INDEPENDENT PRACTICE</span>
        <span className="boolean-plate">DESIGN · ARCHITECTURE · MOTION</span>
        <span className="boolean-plate">FULL STACK · 2026</span>
      </div>
    </section>
  );
}
