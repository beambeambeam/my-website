import { DIA_COLORS } from "@my-website/ui/lib/dia-colors";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import type { MouseEvent } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { useScene } from "@/components/scene";
import { useCanvas } from "@/hooks/use-canvas";
import type { CanvasView } from "@/hooks/use-canvas";
import { createGrid, fillDot, strokeContour } from "@/lib/field";
import { getHeight, getSlope } from "@/posts/interactive-blogs/landscape";

const GAP = 12;

const CONTOURS = 12;

/** Seconds of one step, so the marbles roll at the same speed on every screen. */
const STEP = 1 / 60;

/** How far a marble moves on a slope of 1, as a part of the frame. */
const RATE = 0.0008;

/** Below this speed a marble rests. */
const REST = 5e-5;

/** Steps before a marble rests, whatever its speed. */
const MAX_AGE = 600;

const TRAIL = 45;

const MAX_MARBLES = 160;

const DROP = { cols: 12, rows: 6 };

interface Marble {
  /** Position and speed, as a part of the width and the height. */
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  age: number;
  resting: boolean;
  trail: { x: number; y: number }[];
}

const createMarble = (x: number, y: number): Marble => ({
  x,
  y,
  speedX: 0,
  speedY: 0,
  age: 0,
  resting: false,
  trail: [],
});

/** One step of gradient descent. `momentum` is the part of its speed that a marble keeps. */
const roll = (marble: Marble, momentum: number) => {
  marble.trail.push({ x: marble.x, y: marble.y });

  if (marble.trail.length > TRAIL) {
    marble.trail.shift();
  }

  if (marble.resting) {
    return;
  }

  const slope = getSlope(marble.x, marble.y);
  marble.speedX = marble.speedX * momentum - slope.x * RATE;
  marble.speedY = marble.speedY * momentum - slope.y * RATE;
  marble.x = Math.min(1, Math.max(0, marble.x + marble.speedX));
  marble.y = Math.min(1, Math.max(0, marble.y + marble.speedY));
  marble.age += 1;
  marble.resting =
    marble.age > MAX_AGE || (marble.age > 10 && Math.hypot(marble.speedX, marble.speedY) < REST);
};

/** Draws the ground once. The marbles then move over a copy, which is cheap. */
const createGround = ({ width, height }: CanvasView, color: string) => {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const ratio = window.devicePixelRatio;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);

  if (context) {
    const grid = createGrid(width, height, GAP);
    const heights = grid.nodes.map(({ x, y }) => getHeight(x / width, y / height));
    const low = Math.min(...heights);
    const range = Math.max(...heights) - low;
    context.scale(ratio, ratio);

    for (const [index, { x, y }] of grid.nodes.entries()) {
      // From 0 on the highest ground to 1 in the deepest dip.
      const depth = 1 - (heights[index] - low) / range;
      const band = Math.min(DIA_COLORS.length - 1, Math.floor(depth ** 1.8 * DIA_COLORS.length));
      context.fillStyle = DIA_COLORS[band];
      context.globalAlpha = 0.25 + depth * 0.45;
      fillDot(context, x, y, 1 + depth * 3);
    }

    context.strokeStyle = color;
    context.globalAlpha = 0.16;

    for (let line = 1; line < CONTOURS; line += 1) {
      strokeContour(context, grid, heights, low + (range * line) / CONTOURS);
    }
  }

  return { canvas, width, height, color };
};

/** Marbles roll down a landscape, the way a model walks down its error. */
export const DescentDemo = () => {
  const { cue, values } = useScene();
  const momentum = values.momentum / 100;
  const groundRef = useRef<ReturnType<typeof createGround> | null>(null);
  const marblesRef = useRef<Marble[]>([]);
  const leftoverRef = useRef(0);
  const reduceMotion = useReducedMotion() === true;

  const { canvasRef, requestDraw } = useCanvas((view) => {
    const { context, width, height, elapsed } = view;
    const { color } = getComputedStyle(context.canvas);
    const marbles = marblesRef.current;

    if (
      groundRef.current?.width !== width ||
      groundRef.current.height !== height ||
      groundRef.current.color !== color
    ) {
      groundRef.current = createGround(view, color);
    }

    context.drawImage(groundRef.current.canvas, 0, 0, width, height);
    leftoverRef.current += elapsed;

    while (leftoverRef.current >= STEP) {
      leftoverRef.current -= STEP;

      for (const marble of marbles) {
        roll(marble, momentum);
      }
    }

    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 1.5;

    for (const { x, y, trail } of marbles) {
      context.globalAlpha = 0.35;
      context.beginPath();

      for (const point of trail) {
        context.lineTo(point.x * width, point.y * height);
      }

      context.lineTo(x * width, y * height);
      context.stroke();
      context.globalAlpha = 1;
      fillDot(context, x * width, y * height, 3.5);
    }

    // A marble at rest still pulls in its trail.
    return marbles.some(
      ({ resting, trail, x, y }) => !resting || trail[0].x !== x || trail[0].y !== y,
    );
  });

  const drop = useCallback(
    (marbles: Marble[]) => {
      if (reduceMotion) {
        for (const marble of marbles) {
          while (!marble.resting) {
            roll(marble, momentum);
          }

          marble.trail = [{ x: marble.x, y: marble.y }];
        }
      }

      marblesRef.current = [...marblesRef.current, ...marbles].slice(-MAX_MARBLES);
      requestDraw();
    },
    [momentum, reduceMotion, requestDraw],
  );

  const dropRef = useRef(drop);

  useEffect(() => {
    dropRef.current = drop;
  });

  useEffect(() => {
    if (cue.name !== null) {
      marblesRef.current = [];
      dropRef.current(
        Array.from({ length: DROP.cols * DROP.rows }, (_, index) =>
          createMarble(
            ((index % DROP.cols) + 0.5) / DROP.cols,
            (Math.floor(index / DROP.cols) + 0.5) / DROP.rows,
          ),
        ),
      );
    }
  }, [cue]);

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    // A click from the keyboard has no position, so the marble starts in the top left corner.
    const fromKeyboard = event.detail === 0;

    drop([
      createMarble(
        fromKeyboard ? 0.06 : (event.clientX - box.left) / box.width,
        fromKeyboard ? 0.12 : (event.clientY - box.top) / box.height,
      ),
    ]);
  };

  return (
    <DemoFrame caption="Click to drop a marble. Green is the lowest ground.">
      <button
        type="button"
        aria-label="Drop a marble"
        onClick={onClick}
        className="block w-full cursor-crosshair focus-ring focus-visible:ring-inset"
      >
        <canvas ref={canvasRef} className="block h-80 w-full" />
      </button>
    </DemoFrame>
  );
};
