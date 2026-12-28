import { play } from "@anaarsonist/ruido";
import { DIA_COLORS } from "@my-website/ui/lib/dia-colors";

import { brushBank, createBank, DRAPE_ROWS, landFlake, stepBank } from "@/features/snow/bank";
import type { Bank } from "@/features/snow/bank";
import { playSnow } from "@/features/sound/sound";

/** Size of one snow pixel in CSS px. */
export const CELL = 3;

const SNOW = "#ebe9e6";
const SHADE = "#cfccc8";

/** Screen area in square px per falling flake, and the most flakes on large screens. */
const AREA_PER_FLAKE = 16_000;
const MAX_FALLING = 110;

/** Most flakes in the air, with the ones brushed off a bank. */
const MAX_FLAKES = 260;

/**
 * Shortest time between two frames in ms, about 30 per second. Each frame repaints the whole
 * screen, and a falling flake moves less than one cell in this time. The slack lets a frame that
 * comes a little early still count.
 */
const FRAME_TIME = 1000 / 30 - 2;

/** Downward pull on brushed flakes, in cells per second squared. */
const GRAVITY = 90;

/** Seconds a brushed flake takes to run through the Dia colors and turn white. */
const DIA_TIME = 0.7;

/** A flake in cells, relative to the viewport. */
interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** Phase of the sideways sway. */
  phase: number;
  /** Seconds since a brush threw the flake, or null for one that falls from the sky. */
  age: number | null;
}

interface BankView {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  host: HTMLElement;
  rows: number;
  phase: number;
  bank: Bank;
  /** Whole-cell height of each column on the canvas now, or -1 for a column not drawn yet. */
  drawn: Int16Array;
  /** Viewport position of the canvas in px, measured each frame. */
  left: number;
  top: number;
}

/** A fixed value from 0 to 1 per cell, so the shading does not flicker. */
const grain = (x: number, y: number) => {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43_758.5453;

  return value - Math.floor(value);
};

/** Sets the canvas to one canvas pixel per cell. */
const sizeCanvas = (canvas: HTMLCanvasElement, columns: number, rows: number) => {
  canvas.width = columns;
  canvas.height = rows;
  canvas.style.width = `${columns * CELL}px`;
  canvas.style.height = `${rows * CELL}px`;
};

/** Reads where the bank sits on screen now. */
const measure = (view: BankView) => {
  const rect = view.canvas.getBoundingClientRect();

  view.left = rect.left;
  view.top = rect.top;
};

/** Draws only the columns that changed height, so a resting bank costs no canvas work. */
const drawBank = ({ canvas, ctx, bank, drawn, rows }: BankView) => {
  for (const [column, exact] of bank.heights.entries()) {
    const height = Math.round(exact);

    if (height === drawn[column]) {
      continue;
    }

    drawn[column] = height;
    const drape = Math.min(bank.drape[column], height);

    ctx.clearRect(column, 0, 1, canvas.height);
    ctx.fillStyle = SNOW;
    ctx.fillRect(column, rows - height, 1, height + drape);
    ctx.fillStyle = SHADE;

    // Shaded cells get denser toward the bottom.
    for (let row = rows - height + 1; row < rows + drape; row += 1) {
      if (grain(column, row) < (0.45 * row) / (rows + DRAPE_ROWS)) {
        ctx.fillRect(column, row, 1, 1);
      }
    }
  }
};

const createFlake = (columns: number, y: number): Flake => {
  const size = Math.random() < 0.25 ? 2 : 1;

  return {
    x: Math.random() * columns,
    y,
    vx: 0,
    vy: (size === 2 ? 14 : 9) + Math.random() * 6,
    size,
    phase: Math.random() * Math.PI * 2,
    age: null,
  };
};

const getColor = ({ age }: Flake) =>
  age === null ? SNOW : (DIA_COLORS[Math.floor((age / DIA_TIME) * DIA_COLORS.length)] ?? SNOW);

/**
 * Runs the snow: flakes fall on `sky`, land on the banks, and fly off when the pointer brushes a
 * bank. The banks are canvases inside the page, so they scroll with their edge. With reduced
 * motion, only the resting banks show. Returns a cleanup function.
 */
export const runSnow = (sky: HTMLCanvasElement, bankCanvases: HTMLCanvasElement[]) => {
  const ctx = sky.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let flakes: Flake[] = [];
  let falling = 0;
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;

  const views = bankCanvases.flatMap((canvas): BankView[] => {
    const bankCtx = canvas.getContext("2d");
    const host = canvas.parentElement;

    if (bankCtx === null || host === null) {
      return [];
    }

    const rows = Number(canvas.dataset.snowBank);
    const phase = Math.random() * Math.PI * 2;

    return [
      {
        canvas,
        ctx: bankCtx,
        host,
        rows,
        phase,
        bank: createBank(0, rows, phase),
        drawn: new Int16Array(),
        left: 0,
        top: 0,
      },
    ];
  });

  /** Moves a flake one step. Returns false once it lands or leaves the screen. */
  const stepFlake = (flake: Flake, dt: number) => {
    const before = flake.y;

    if (flake.age === null) {
      flake.phase += dt;
      flake.x += Math.sin(flake.phase) * 4 * dt;
    } else {
      flake.age += dt;
      flake.vy += GRAVITY * dt;
      flake.x += flake.vx * dt;
    }

    flake.y += flake.vy * dt;

    for (const { bank, left, top, rows } of views) {
      const column = Math.floor(flake.x - left / CELL);

      if (flake.vy > 0 && column >= 0 && column < bank.heights.length) {
        const surface = top / CELL + rows - bank.heights[column] - flake.size;

        if (before < surface && flake.y >= surface) {
          landFlake(bank, column, flake.size);

          // Snow from the sky never stops, so only the shoved flakes are heard.
          if (flake.age !== null) {
            play("flake");
          }

          return false;
        }
      }
    }

    return flake.y < sky.height;
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);

    // Brushed flakes are fast, so they get every frame.
    if (now - last < FRAME_TIME && flakes.every(({ age }) => age === null)) {
      return;
    }

    const dt = Math.min((now - last) / 1000, 0.05);

    last = now;

    for (const view of views) {
      measure(view);
      stepBank(view.bank, dt);
    }

    flakes = flakes.filter((flake) => stepFlake(flake, dt));

    const missing = falling - flakes.filter(({ age }) => age === null).length;

    for (let index = 0; index < missing; index += 1) {
      // Spread the start heights, so flakes that left together do not return as a row.
      flakes.push(createFlake(sky.width, -2 - Math.random() * 40));
    }

    for (const view of views) {
      if (view.top < innerHeight && view.top + view.canvas.height * CELL > 0) {
        drawBank(view);
      }
    }

    if (ctx !== null) {
      ctx.clearRect(0, 0, sky.width, sky.height);

      for (const flake of flakes) {
        ctx.fillStyle = getColor(flake);
        ctx.fillRect(Math.round(flake.x), Math.round(flake.y), flake.size, flake.size);
      }
    }
  };

  /** Starts the loop, or shows the resting banks with reduced motion. */
  const start = () => {
    cancelAnimationFrame(frame);

    if (reducedMotion.matches) {
      flakes = [];
      ctx?.clearRect(0, 0, sky.width, sky.height);

      for (const view of views) {
        view.bank.heights.set(view.bank.rest);
        drawBank(view);
      }
    } else {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const resizeSky = () => {
    sizeCanvas(sky, Math.ceil(innerWidth / CELL), Math.ceil(innerHeight / CELL));
    falling = Math.min(MAX_FALLING, Math.round((innerWidth * innerHeight) / AREA_PER_FLAKE));
  };

  const onPointerMove = (event: PointerEvent) => {
    const from = pointer ?? { x: event.clientX, y: event.clientY };

    pointer = { x: event.clientX, y: event.clientY };

    if (reducedMotion.matches) {
      return;
    }

    for (const view of views) {
      const { bank, rows } = view;

      measure(view);

      const bottom = view.top + (rows + DRAPE_ROWS) * CELL;

      // The path of the pointer must cross the bank, because a fast move can jump over it.
      if (Math.max(from.y, pointer.y) >= view.top && Math.min(from.y, pointer.y) <= bottom) {
        const surfaces = Float32Array.from(bank.heights);

        const cleared = brushBank(
          bank,
          (from.x - view.left) / CELL,
          (pointer.x - view.left) / CELL,
        );

        if (cleared.length > 0) {
          playSnow(cleared.length);
        }

        const push = Math.max(-40, Math.min(40, (pointer.x - from.x) * 1.5));

        for (const column of cleared.slice(0, Math.max(0, MAX_FLAKES - flakes.length))) {
          flakes.push({
            x: view.left / CELL + column,
            y: view.top / CELL + rows - surfaces[column] - 1,
            vx: push * Math.random() + (Math.random() - 0.5) * 24,
            vy: -15 - Math.random() * 30,
            size: Math.random() < 0.3 ? 2 : 1,
            phase: 0,
            age: 0,
          });
        }
      }
    }
  };

  const onPointerEnd = () => {
    pointer = null;
  };

  const resizeObserver = new ResizeObserver(() => {
    for (const view of views) {
      const columns = Math.floor(view.host.clientWidth / CELL);

      if (columns !== view.bank.heights.length) {
        view.bank = createBank(columns, view.rows, view.phase);
        view.drawn = new Int16Array(columns).fill(-1);
        sizeCanvas(view.canvas, columns, view.rows + DRAPE_ROWS);
        drawBank(view);
      }
    }
  });

  resizeSky();
  flakes = Array.from({ length: falling }, () =>
    createFlake(sky.width, Math.random() * sky.height),
  );

  for (const { host } of views) {
    resizeObserver.observe(host);
  }

  window.addEventListener("resize", resizeSky);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerEnd);
  window.addEventListener("pointercancel", onPointerEnd);
  document.documentElement.addEventListener("pointerleave", onPointerEnd);
  reducedMotion.addEventListener("change", start);
  start();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    window.removeEventListener("resize", resizeSky);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerEnd);
    window.removeEventListener("pointercancel", onPointerEnd);
    document.documentElement.removeEventListener("pointerleave", onPointerEnd);
    reducedMotion.removeEventListener("change", start);
  };
};
