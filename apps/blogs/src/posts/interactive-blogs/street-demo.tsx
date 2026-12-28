import { DIA_COLORS } from "@my-website/ui/lib/dia-colors";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { useScene } from "@/components/scene";
import { useCanvas } from "@/hooks/use-canvas";
import { createGrid, fillDot, strokeContour } from "@/lib/field";
import type { Grid } from "@/lib/field";
import { createRandom } from "@/lib/random";
import { curved, score, straight, train } from "@/posts/interactive-blogs/svm";

const POINTS_PER_SIDE = 20;

const GAP = 14;

/** How fast the street follows the points. Higher is faster. */
const FOLLOW = 12;

/** How close a press must be to pick up a point, in px. */
const REACH = 24;

/** Keeps a dragged point inside the frame, as a part of the width and the height. */
const EDGE = 0.04;

const random = createRandom(5);

/** Two moons that hook into each other. Positions are a part of the width and the height. */
const createPoints = () =>
  [1, -1].flatMap((side) =>
    Array.from({ length: POINTS_PER_SIDE }, (_, index) => {
      const turn = (index / (POINTS_PER_SIDE - 1)) * Math.PI;

      return {
        side,
        x: 0.5 - side * 0.1 + Math.cos(turn) * 0.22 + (random() - 0.5) * 0.06,
        y: 0.5 + side * 0.1 - side * Math.sin(turn) * 0.4 + (random() - 0.5) * 0.12,
      };
    }),
  );

const initialPoints = createPoints();

const getColor = (side: number) => (side > 0 ? DIA_COLORS[1] : DIA_COLORS[4]);

interface Field {
  width: number;
  height: number;
  grid: Grid;
  /** The score of each node on screen. */
  shown: Float32Array;
}

const clamp = (value: number) => Math.min(1 - EDGE, Math.max(EDGE, value));

const createField = (width: number, height: number): Field => {
  const grid = createGrid(width, height, GAP);

  return { width, height, grid, shown: new Float32Array(grid.nodes.length) };
};

/** The index of the point under the pointer, or `null`. */
const findPoint = (
  points: typeof initialPoints,
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
) => {
  const box = canvas.getBoundingClientRect();

  const distances = points.map(({ x, y }) =>
    Math.hypot(box.left + x * box.width - clientX, box.top + y * box.height - clientY),
  );

  const nearest = Math.min(...distances);

  return nearest <= REACH ? distances.indexOf(nearest) : null;
};

/** Finds the widest street between two groups, and finds it again when the reader moves a point. */
export const StreetDemo = () => {
  const { cue } = useScene();
  const kernel = cue.name === "bend" ? curved : straight;
  const [supportCount, setSupportCount] = useState<number | null>(null);
  const reduceMotion = useReducedMotion() === true;
  const pointsRef = useRef(initialPoints);
  const modelRef = useRef({ kernel, weights: initialPoints.map(() => 0), stale: true });
  const fieldRef = useRef<Field | null>(null);
  const dragRef = useRef<number | null>(null);

  const { canvasRef, requestDraw } = useCanvas(({ context, width, height, elapsed }) => {
    // Half the height is 1 on both axes, so the street has the same width in every direction.
    const toPlace = ({ x, y }: { x: number; y: number }) => ({
      x: (x - width / 2) / (height / 2),
      y: (y - height / 2) / (height / 2),
    });

    const samples = pointsRef.current.map(({ x, y, side }) => ({
      ...toPlace({ x: x * width, y: y * height }),
      side,
    }));

    const isNew = fieldRef.current?.width !== width || fieldRef.current.height !== height;
    const field = isNew || !fieldRef.current ? createField(width, height) : fieldRef.current;
    const { grid, shown } = field;
    const model = modelRef.current;
    fieldRef.current = field;

    if (model.kernel !== kernel) {
      modelRef.current = {
        kernel,
        weights: train(
          samples,
          kernel,
          samples.map(() => 0),
          300,
        ),
        stale: false,
      };
    } else if (model.stale || isNew) {
      model.weights = train(samples, kernel, model.weights, isNew ? 300 : 40);
      model.stale = false;
    }

    const { weights } = modelRef.current;
    const follow = isNew || reduceMotion ? 1 : 1 - Math.exp(-FOLLOW * elapsed);
    let moving = false;

    for (const [index, node] of grid.nodes.entries()) {
      const change = score(toPlace(node), samples, kernel, weights) - shown[index];
      shown[index] += change * follow;
      moving ||= Math.abs(change) > 0.01;

      const strength = Math.min(1, Math.abs(shown[index]));
      context.fillStyle = getColor(shown[index]);
      context.globalAlpha = 0.12 + strength * 0.3;
      fillDot(context, node.x, node.y, 0.8 + strength ** 2 * 3);
    }

    const { color, backgroundColor } = getComputedStyle(context.canvas);
    context.strokeStyle = color;
    context.lineWidth = 1;
    context.globalAlpha = 0.35;
    strokeContour(context, grid, shown, 1);
    strokeContour(context, grid, shown, -1);
    context.lineWidth = 2;
    context.globalAlpha = 1;
    strokeContour(context, grid, shown, 0);

    for (const [index, { x, y, side }] of pointsRef.current.entries()) {
      // A ring marks a point that pushes on the street.
      context.fillStyle = weights[index] > 0.001 ? color : backgroundColor;
      fillDot(context, x * width, y * height, 9);
      context.fillStyle = backgroundColor;
      fillDot(context, x * width, y * height, 7.5);
      context.fillStyle = getColor(side);
      fillDot(context, x * width, y * height, 5);
    }

    setSupportCount(weights.filter((weight) => weight > 0.001).length);

    return moving;
  });

  useEffect(requestDraw, [kernel, requestDraw]);

  useEffect(() => {
    const canvas = canvasRef.current;

    // A touch on a point drags it. A touch anywhere else still scrolls the page.
    const onTouchStart = (event: TouchEvent) => {
      const [touch] = event.touches;

      if (canvas && findPoint(pointsRef.current, canvas, touch.clientX, touch.clientY) !== null) {
        event.preventDefault();
      }
    };

    canvas?.addEventListener("touchstart", onTouchStart, { passive: false });

    return () => {
      canvas?.removeEventListener("touchstart", onTouchStart);
    };
  }, [canvasRef]);

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = findPoint(
      pointsRef.current,
      event.currentTarget,
      event.clientX,
      event.clientY,
    );

    if (dragRef.current !== null) {
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.style.cursor = "grabbing";
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const dragged = dragRef.current;

    if (dragged === null) {
      canvas.style.cursor =
        findPoint(pointsRef.current, canvas, event.clientX, event.clientY) === null ? "" : "grab";
    } else {
      const box = canvas.getBoundingClientRect();
      pointsRef.current = pointsRef.current.with(dragged, {
        ...pointsRef.current[dragged],
        x: clamp((event.clientX - box.left) / box.width),
        y: clamp((event.clientY - box.top) / box.height),
      });
      modelRef.current.stale = true;
      requestDraw();
    }
  };

  const onRelease = (event: PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = null;
    event.currentTarget.style.cursor = "";
  };

  return (
    <DemoFrame
      caption={
        <output>
          {supportCount ?? "–"} of {initialPoints.length} points hold up the street. They have a
          ring.
        </output>
      }
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
        className="block h-80 w-full bg-background"
      />
    </DemoFrame>
  );
};
