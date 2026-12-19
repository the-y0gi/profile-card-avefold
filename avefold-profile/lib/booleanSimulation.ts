export type SymbolMode = "gates" | "bits" | "flux";
export type TopologyMode = "react" | "node" | "mongo";

export interface SymbolMeta {
  id: SymbolMode;
  label: string;
  off: string;
  on: string;
}

export const SYMBOL_MODES: Record<SymbolMode, SymbolMeta> = {
  gates: { id: "gates", label: "GATES", off: "·", on: "+" },
  bits: { id: "bits", label: "BITS", off: "0", on: "1" },
  flux: { id: "flux", label: "FLUX", off: "↙", on: "↗" },
};

export const SYMBOL_MODE_ORDER: SymbolMode[] = ["gates", "bits", "flux"];

export const TOPOLOGY_META: Record<TopologyMode, { id: TopologyMode; label: string }> = {
  react: { id: "react", label: "REACT" },
  node: { id: "node", label: "NODE" },
  mongo: { id: "mongo", label: "MONGO" },
};

export const TOPOLOGY_ORDER: TopologyMode[] = ["react", "node", "mongo"];

export interface WavePulse {
  x: number;
  y: number;
  prevRadius: number;
  radius: number;
  maxRadius: number;
  speed: number;
  echoed: boolean;
}

export interface GridPalette {
  offBg: string;
  onBg: string;
  gridGap: string;
  offGlyph: string;
  onGlyph: string;
  flashColor: string;
}

function spatialHash(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = spatialHash(ix, iy, seed);
  const b = spatialHash(ix + 1, iy, seed);
  const c = spatialHash(ix, iy + 1, seed);
  const d = spatialHash(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export interface MatrixBuffers {
  grid: Uint8Array;
  nextGrid: Uint8Array;
  energy: Float32Array;
  flash: Float32Array;
}

/**
 * Allocates synchronized grid, scratch, energy, and flash buffers.
 */
export function createMatrixBuffers(
  cols: number,
  rows: number,
  seed = 31,
  prevGrid?: Uint8Array | null,
  prevCols = 0,
  prevRows = 0,
  noiseFreq = 0.15,
): MatrixBuffers {
  const grid = prevGrid
    ? resizeBooleanGrid(prevGrid, prevCols, prevRows, cols, rows, seed)
    : createBooleanGrid(cols, rows, seed, noiseFreq);
  return {
    grid,
    nextGrid: new Uint8Array(cols * rows),
    energy: Float32Array.from(grid),
    flash: new Float32Array(cols * rows),
  };
}

/**
 * Returns theme-aware matrix palettes:
 * Dark mode uses Obsidian + Electric Mint (#1ff0a8).
 * Light mode uses Crisp Paper + Deep Electric Indigo (#3822ff), with optional
 * pre-inversion when composited under `mix-blend-mode: difference` + `invert(1)`.
 */
export function getMatrixPalette(theme: "dark" | "light", invertForBlend = false): GridPalette {
  if (theme === "light") {
    if (invertForBlend) {
      return {
        offBg: "#000000",
        onBg: "#f599b7",
        gridGap: "rgba(245, 153, 183, 0.24)",
        offGlyph: "rgba(245, 153, 183, 0.72)",
        onGlyph: "rgba(0, 0, 0, 0.9)",
        flashColor: "#ffffff",
      };
    }
    return {
      offBg: "#ffffff",
      onBg: "#0a6648",
      gridGap: "rgba(10, 102, 72, 0.14)",
      offGlyph: "rgba(10, 102, 72, 0.72)",
      onGlyph: "rgba(255, 255, 255, 0.92)",
      flashColor: "#141614",
    };
  }

  return {
    offBg: "#0a0b0a",
    onBg: "#1ff0a8",
    gridGap: "rgba(31, 240, 168, 0.12)",
    offGlyph: "rgba(31, 240, 168, 0.65)",
    onGlyph: "rgba(10, 11, 10, 0.9)",
    flashColor: "#ffffff",
  };
}

/**
 * Creates a seeded binary matrix with smooth organic clusters balanced near 50% density.
 */
export function createBooleanGrid(cols: number, rows: number, seed = 31, noiseFreq = 0.15): Uint8Array {
  const grid = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const n1 = smoothNoise(x * noiseFreq, y * noiseFreq, seed);
      const n2 = smoothNoise(x * noiseFreq * 2.3, y * noiseFreq * 2.3, seed + 19);
      const n3 = spatialHash(x, y, seed + 41);
      const value = n1 * 0.64 + n2 * 0.26 + n3 * 0.10;
      grid[y * cols + x] = value > 0.495 ? 1 : 0;
    }
  }
  return grid;
}

/**
 * Resizes an existing grid while preserving overlapping cell states.
 */
export function resizeBooleanGrid(
  prev: Uint8Array | null,
  prevCols: number,
  prevRows: number,
  nextCols: number,
  nextRows: number,
  seed = 31,
): Uint8Array {
  if (!prev || prevCols <= 0 || prevRows <= 0) {
    return createBooleanGrid(nextCols, nextRows, seed);
  }
  if (prevCols === nextCols && prevRows === nextRows) {
    return prev;
  }

  const next = createBooleanGrid(nextCols, nextRows, seed);
  const copyCols = Math.min(prevCols, nextCols);
  const copyRows = Math.min(prevRows, nextRows);

  for (let y = 0; y < copyRows; y += 1) {
    const prevOffset = y * prevCols;
    const nextOffset = y * nextCols;
    for (let x = 0; x < copyCols; x += 1) {
      next[nextOffset + x] = prev[prevOffset + x];
    }
  }
  return next;
}

/**
 * Advances the cellular matrix according to the active stack topology:
 * - react: balanced component lattice with orthogonal symmetry
 * - node: streaming packet advection drifting across rows
 * - mongo: cohesive document clusters with dense interior gravity
 */
export function stepBooleanGrid(
  grid: Uint8Array,
  next: Uint8Array,
  cols: number,
  rows: number,
  tick: number,
  topology: TopologyMode,
): void {
  if (cols < 3 || rows < 3) return;

  let activeCount = 0;
  for (let i = 0; i < grid.length; i += 1) activeCount += grid[i];
  const density = activeCount / grid.length;

  next.set(grid);

  if (topology === "node") {
    // Event-stream drift with balanced packet injection so density stays near 45-55%.
    for (let y = 0; y < rows; y += 1) {
      const dir = y % 2 === 0 ? 1 : -1;
      const shouldDrift = (y + tick) % 2 === 0;
      for (let x = 0; x < cols; x += 1) {
        const srcX = shouldDrift ? (x - dir + cols) % cols : x;
        const idx = y * cols + x;
        const sample = grid[y * cols + srcX];
        const up = grid[((y - 1 + rows) % rows) * cols + x];
        const down = grid[((y + 1) % rows) * cols + x];
        if (up === down && Math.random() < 0.14) {
          next[idx] = up;
        } else {
          next[idx] = sample;
        }
      }
    }
    const packetRow = Math.floor(spatialHash(tick, 9, 17) * rows);
    const packetVal = density < 0.45 ? 1 : density > 0.55 ? 0 : tick % 2;
    const packetCol = packetRow % 2 === 0 ? 0 : Math.max(0, cols - 4);
    for (let dx = 0; dx < Math.min(4, cols); dx += 1) {
      next[packetRow * cols + packetCol + dx] = packetVal;
    }
    grid.set(next);
    return;
  }

  // Homeostasis-balanced perimeter seeding so neither polarity ever dies out.
  const bandLen = Math.max(3, Math.floor(Math.min(cols, rows) * 0.25));
  const injectVal = density < 0.46 ? 1 : density > 0.54 ? 0 : tick % 2;
  const phase = tick % 4;
  if (phase === 0) {
    const startX = Math.floor(spatialHash(tick, 1, 5) * Math.max(1, cols - bandLen));
    for (let x = startX; x < Math.min(cols, startX + bandLen); x += 1) next[x] = injectVal;
  } else if (phase === 1) {
    const startY = Math.floor(spatialHash(tick, 3, 19) * Math.max(1, rows - bandLen));
    for (let y = startY; y < Math.min(rows, startY + bandLen); y += 1) next[y * cols + (cols - 1)] = injectVal;
  } else if (phase === 2) {
    const startX = Math.floor(spatialHash(tick, 5, 31) * Math.max(1, cols - bandLen));
    for (let x = startX; x < Math.min(cols, startX + bandLen); x += 1) {
      next[(rows - 1) * cols + x] = injectVal;
    }
  } else {
    const startY = Math.floor(spatialHash(tick, 7, 43) * Math.max(1, rows - bandLen));
    for (let y = startY; y < Math.min(rows, startY + bandLen); y += 1) next[y * cols] = injectVal;
  }

  const highThresh = topology === "mongo" ? 5 : 6;
  const lowThresh = topology === "mongo" ? 3 : 2;
  const densityRestore = (0.5 - density) * 0.65;

  for (let y = 0; y < rows; y += 1) {
    const yUp = (y - 1 + rows) % rows;
    const yDown = (y + 1) % rows;
    for (let x = 0; x < cols; x += 1) {
      const xLeft = (x - 1 + cols) % cols;
      const xRight = (x + 1) % cols;
      const idx = y * cols + x;
      const current = grid[idx];

      const neighbors =
        grid[yUp * cols + xLeft] +
        grid[yUp * cols + x] +
        grid[yUp * cols + xRight] +
        grid[y * cols + xLeft] +
        grid[y * cols + xRight] +
        grid[yDown * cols + xLeft] +
        grid[yDown * cols + x] +
        grid[yDown * cols + xRight];

      const noise = Math.random();

      if (neighbors >= highThresh) {
        next[idx] = density > 0.58 && noise < 0.16 ? 0 : 1;
      } else if (neighbors <= lowThresh) {
        next[idx] = density < 0.42 && noise < 0.16 ? 1 : 0;
      } else if (neighbors >= 5) {
        next[idx] = noise < Math.min(0.88, Math.max(0.45, 0.7 + densityRestore)) ? 1 : 0;
      } else if (neighbors <= 3) {
        next[idx] = noise < Math.min(0.88, Math.max(0.45, 0.7 - densityRestore)) ? 0 : 1;
      } else {
        // 4-4 equilibrium boundary: gentle traveling wave drift keeps territories alive.
        const bias = Math.sin(x * 0.24 - y * 0.18 + tick * 0.18) + densityRestore * 1.8;
        if (noise < 0.26) {
          next[idx] = bias > 0 ? 1 : 0;
        } else if (noise < 0.36) {
          next[idx] = current ^ 1;
        } else {
          next[idx] = current;
        }
      }
    }
  }

  grid.set(next);
}

/**
 * Spawns an octagonal computational pulse wave from (x, y).
 */
export function spawnWave(
  waves: WavePulse[],
  x: number,
  y: number,
  width: number,
  height: number,
  echoed = false,
): void {
  const maxRadius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 90;
  const speed = Math.max(440, Math.max(width, height) * 0.72);
  waves.push({
    x,
    y,
    prevRadius: 0,
    radius: 0,
    maxRadius,
    speed,
    echoed,
  });
  if (waves.length > 8) {
    waves.shift();
  }
}

/**
 * Advances active octagonal shockwaves and eases per-cell energy + flash state.
 */
export function advanceFieldPhysics(
  waves: WavePulse[],
  grid: Uint8Array,
  energy: Float32Array,
  flash: Float32Array,
  cols: number,
  rows: number,
  cellSize: number,
  originX: number,
  originY: number,
  dt: number,
  instantSnap: boolean,
): void {
  const decay = Math.exp(-dt * 4.8);
  const morphRate = instantSnap ? 1 : Math.min(1, dt * 12);

  for (let i = 0; i < grid.length; i += 1) {
    const target = grid[i];
    energy[i] += (target - energy[i]) * morphRate;
    if (flash[i] > 0.005) {
      flash[i] *= decay;
    } else if (flash[i] !== 0) {
      flash[i] = 0;
    }
  }

  for (let w = waves.length - 1; w >= 0; w -= 1) {
    const wave = waves[w];
    wave.prevRadius = wave.radius;
    wave.radius += wave.speed * dt;

    // Emit a subtle secondary harmonic echo ring shortly after primary impulse.
    if (!wave.echoed && wave.radius > 84) {
      wave.echoed = true;
      waves.push({
        x: wave.x,
        y: wave.y,
        prevRadius: 0,
        radius: 0,
        maxRadius: wave.maxRadius * 0.82,
        speed: wave.speed * 0.92,
        echoed: true,
      });
    }

    const minCol = Math.max(0, Math.floor((wave.x - wave.radius - originX) / cellSize) - 1);
    const maxCol = Math.min(cols - 1, Math.ceil((wave.x + wave.radius - originX) / cellSize) + 1);
    const minRow = Math.max(0, Math.floor((wave.y - wave.radius - originY) / cellSize) - 1);
    const maxRow = Math.min(rows - 1, Math.ceil((wave.y + wave.radius - originY) / cellSize) + 1);

    for (let y = minRow; y <= maxRow; y += 1) {
      const cy = originY + (y + 0.5) * cellSize;
      const dy = Math.abs(cy - wave.y);
      for (let x = minCol; x <= maxCol; x += 1) {
        const cx = originX + (x + 0.5) * cellSize;
        const dx = Math.abs(cx - wave.x);
        // Octagonal distance metric blends Euclidean circle with Manhattan diamond.
        const dist = Math.hypot(dx, dy) * 0.68 + (dx + dy) * 0.32;
        if (dist >= wave.prevRadius && dist < wave.radius) {
          const idx = y * cols + x;
          grid[idx] ^= 1;
          flash[idx] = 1;
        }
      }
    }

    if (wave.radius > wave.maxRadius) {
      waves.splice(w, 1);
    }
  }
}

/**
 * Draws custom vector glyph geometry for GATES and FLUX modes or crisp text for BITS.
 */
function drawCellGlyph(
  ctx: CanvasRenderingContext2D,
  mode: SymbolMode,
  isOn: boolean,
  cx: number,
  cy: number,
  cellSize: number,
  color: string,
  fontFamily: string,
): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (mode === "bits") {
    const fontSize = Math.max(9, Math.round(cellSize * 0.32));
    ctx.font = `500 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isOn ? "1" : "0", cx, cy);
    return;
  }

  if (mode === "gates") {
    if (isOn) {
      const arm = Math.max(3, cellSize * 0.13);
      ctx.lineWidth = Math.max(1.2, cellSize * 0.042);
      ctx.beginPath();
      ctx.moveTo(cx - arm, cy);
      ctx.lineTo(cx + arm, cy);
      ctx.moveTo(cx, cy - arm);
      ctx.lineTo(cx, cy + arm);
      ctx.stroke();
    } else {
      const dotR = Math.max(1.2, cellSize * 0.045);
      ctx.beginPath();
      ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // FLUX mode: crisp directional diagonal arrow vectors.
  const len = Math.max(3, cellSize * 0.14);
  const head = Math.max(2, cellSize * 0.08);
  ctx.lineWidth = Math.max(1.2, cellSize * 0.042);
  ctx.beginPath();
  if (isOn) {
    ctx.moveTo(cx - len, cy + len);
    ctx.lineTo(cx + len, cy - len);
    ctx.moveTo(cx + len - head, cy - len);
    ctx.lineTo(cx + len, cy - len);
    ctx.lineTo(cx + len, cy - len + head);
  } else {
    ctx.moveTo(cx + len, cy - len);
    ctx.lineTo(cx - len, cy + len);
    ctx.moveTo(cx - len + head, cy + len);
    ctx.lineTo(cx - len, cy + len);
    ctx.lineTo(cx - len, cy + len - head);
  }
  ctx.stroke();
}

export interface RenderGridOptions {
  grid: Uint8Array;
  energy: Float32Array;
  flash: Float32Array;
  cols: number;
  rows: number;
  width: number;
  height: number;
  cellSize: number;
  originX: number;
  originY: number;
  symbolMode: SymbolMode;
  palette: GridPalette;
  fontFamily: string;
}

/**
 * Renders the cellular matrix with smooth scale-morphed active tiles, subtle
 * architectural grid lines at macro zoom, pulse highlights, and vector glyphs.
 */
export function renderBooleanGrid(ctx: CanvasRenderingContext2D, opts: RenderGridOptions): void {
  const {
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
    symbolMode,
    palette,
    fontFamily,
  } = opts;

  ctx.fillStyle = palette.offBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural lattice lines when cells are large enough.
  const latticeAlpha = Math.max(0, Math.min(1, (cellSize - 18) / 14));
  if (latticeAlpha > 0.02) {
    ctx.strokeStyle = palette.gridGap;
    ctx.lineWidth = 1;
    ctx.globalAlpha = latticeAlpha;
    ctx.beginPath();
    for (let x = 0; x <= cols; x += 1) {
      const px = Math.floor(originX + x * cellSize) + 0.5;
      if (px < -1 || px > width + 1) continue;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
    }
    for (let y = 0; y <= rows; y += 1) {
      const py = Math.floor(originY + y * cellSize) + 0.5;
      if (py < -1 || py > height + 1) continue;
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Smoothly interpolated active tiles.
  const inset = cellSize >= 24 ? 1.5 : 0;
  ctx.fillStyle = palette.onBg;
  for (let y = 0; y < rows; y += 1) {
    const py = originY + y * cellSize;
    if (py + cellSize < 0 || py > height) continue;

    for (let x = 0; x < cols; x += 1) {
      const idx = y * cols + x;
      const e = energy[idx];
      if (e <= 0.03) continue;

      const px = originX + x * cellSize;
      if (px + cellSize < 0 || px > width) continue;

      const maxSpan = cellSize - inset * 2;
      const span = e > 0.97 ? cellSize : Math.max(1, maxSpan * (0.25 + 0.75 * e));
      const pad = (cellSize - span) * 0.5;
      ctx.fillRect(Math.floor(px + pad), Math.floor(py + pad), Math.ceil(span), Math.ceil(span));
    }
  }

  // Wave flash pulse highlight.
  for (let y = 0; y < rows; y += 1) {
    const py = originY + y * cellSize;
    if (py + cellSize < 0 || py > height) continue;

    for (let x = 0; x < cols; x += 1) {
      const f = flash[y * cols + x];
      if (f <= 0.02) continue;
      const px = originX + x * cellSize;
      if (px + cellSize < 0 || px > width) continue;

      ctx.fillStyle = palette.flashColor;
      ctx.globalAlpha = Math.min(0.45, f * 0.45);
      ctx.fillRect(Math.floor(px), Math.floor(py), Math.ceil(cellSize), Math.ceil(cellSize));
    }
  }
  ctx.globalAlpha = 1;

  // Draw crisp glyphs when cells are legible.
  const glyphAlpha = Math.max(0, Math.min(1, (cellSize - 17) / 10));
  if (glyphAlpha <= 0.02) return;

  ctx.globalAlpha = glyphAlpha;
  for (let y = 0; y < rows; y += 1) {
    const cy = originY + (y + 0.5) * cellSize;
    if (cy < -cellSize || cy > height + cellSize) continue;

    for (let x = 0; x < cols; x += 1) {
      const cx = originX + (x + 0.5) * cellSize;
      if (cx < -cellSize || cx > width + cellSize) continue;

      const idx = y * cols + x;
      const isOn = energy[idx] > 0.55 || grid[idx] === 1 && energy[idx] > 0.45;
      drawCellGlyph(
        ctx,
        symbolMode,
        isOn,
        cx,
        cy,
        cellSize,
        isOn ? palette.onGlyph : palette.offGlyph,
        fontFamily,
      );
    }
  }
  ctx.globalAlpha = 1;
}
