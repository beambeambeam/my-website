import { CELL, countFalling, sizeCanvas, SNOW } from "@/features/snow/engine";

/** Depth at which a flake appears, as a share of the way from the viewer to the ground. */
const START_DEPTH = 0.25;

/** Depth a flake still counts up after it lands at 1, while it melts. */
const MELT_DEPTH = 0.12;

/** Depth over which a new flake fades in, so the ones near the center do not pop up. */
const FADE_DEPTH = 0.08;

/** Flakes per flake of the side view. Close to the viewer, most are outside the screen. */
const DENSITY = 2;

/** A flake seen from above. */
export interface OverheadFlake {
  /** Place on the ground below the flake, in cells from the center of the screen. */
  x: number;
  y: number;
  /** Distance from the viewer: 1 is the ground, and above 1 the flake lies there and melts. */
  depth: number;
  /** Depth gained per second. */
  speed: number;
  /** Phase of the sideways sway. */
  phase: number;
}

export const createOverheadFlake = (
  columns: number,
  rows: number,
  depth = START_DEPTH,
): OverheadFlake => ({
  x: (Math.random() - 0.5) * columns,
  y: (Math.random() - 0.5) * rows,
  depth,
  speed: 0.1 + Math.random() * 0.06,
  phase: Math.random() * Math.PI * 2,
});

/** Moves a flake one step. Returns false once it has melted. */
export const stepOverheadFlake = (flake: OverheadFlake, dt: number) => {
  if (flake.depth < 1) {
    flake.phase += dt;
    flake.x += Math.sin(flake.phase) * 4 * dt;
  }

  flake.depth += flake.speed * dt;

  return flake.depth < 1 + MELT_DEPTH;
};

/** Where a flake shows, in cells from the center. It shrinks and nears the center as it falls. */
export const projectFlake = ({ x, y, depth }: OverheadFlake) => {
  const scale = 1 / Math.min(depth, 1);

  return {
    x: x * scale,
    y: y * scale,
    size: Math.round(scale),
    alpha: Math.min(1, (depth - START_DEPTH) / FADE_DEPTH, (1 + MELT_DEPTH - depth) / MELT_DEPTH),
  };
};

/**
 * Runs the snow as seen from above: flakes fall away from the viewer and melt on the ground. With
 * reduced motion, no snow shows. Returns a cleanup function, or null without a 2D context.
 */
export const runOverheadSnow = (sky: HTMLCanvasElement) => {
  const ctx = sky.getContext("2d");

  if (ctx === null) {
    return null;
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let flakes: OverheadFlake[] = [];
  let frame = 0;
  let last = 0;

  // Flakes near the viewer are fast, so unlike the side view this draws every frame.
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);

    last = now;
    flakes = flakes.map((flake) =>
      stepOverheadFlake(flake, dt) ? flake : createOverheadFlake(sky.width, sky.height),
    );

    ctx.clearRect(0, 0, sky.width, sky.height);
    ctx.fillStyle = SNOW;

    for (const flake of flakes) {
      const { x, y, size, alpha } = projectFlake(flake);

      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillRect(
        Math.round(sky.width / 2 + x - size / 2),
        Math.round(sky.height / 2 + y - size / 2),
        size,
        size,
      );
    }
  };

  /** Fits the snow to the screen and starts the loop, or clears it with reduced motion. */
  const start = () => {
    cancelAnimationFrame(frame);
    // This also clears the canvas.
    sizeCanvas(sky, Math.ceil(innerWidth / CELL), Math.ceil(innerHeight / CELL));

    if (reducedMotion.matches) {
      return;
    }

    // Spread the depths, so the flakes do not land together.
    flakes = Array.from({ length: countFalling() * DENSITY }, () =>
      createOverheadFlake(
        sky.width,
        sky.height,
        START_DEPTH + Math.random() * (1 + MELT_DEPTH - START_DEPTH),
      ),
    );
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  window.addEventListener("resize", start);
  reducedMotion.addEventListener("change", start);
  start();

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", start);
    reducedMotion.removeEventListener("change", start);
  };
};
