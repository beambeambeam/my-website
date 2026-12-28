import { DIA_COLORS } from "@my-website/ui/lib/dia-colors";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";

import { DemoFrame } from "@/components/demo-frame";
import { useScene } from "@/components/scene";
import { useCanvas } from "@/hooks/use-canvas";
import { createGrid, fillDot } from "@/lib/field";
import type { Grid } from "@/lib/field";
import { createRandom } from "@/lib/random";

const COLORS = [DIA_COLORS[1], DIA_COLORS[3], DIA_COLORS[4]];

/** Centers of the three groups, as a part of the width and the height. */
const CENTERS = [
  { x: 0.3, y: 0.36 },
  { x: 0.7, y: 0.32 },
  { x: 0.5, y: 0.7 },
];

const POINTS_PER_GROUP = 26;

/** Points of each group that land in the next group. Real data is never clean. */
const STRAYS = 3;

/** How far the points of a group spread. Wide enough for the groups to mix. */
const SPREAD = 0.42;

/** Keeps the points inside the frame, as a part of the width and the height. */
const EDGE = 0.05;

const GAP = 14;

/** How fast the field follows a new `k`. Higher is faster. */
const FOLLOW = 11;

const random = createRandom(11);

const clamp = (value: number) => Math.min(1 - EDGE, Math.max(EDGE, value));

const points = CENTERS.flatMap((_, group) =>
  Array.from({ length: POINTS_PER_GROUP }, (_point, index) => {
    const center = CENTERS[index < STRAYS ? (group + 1) % CENTERS.length : group];

    return {
      group,
      // The mean of three random numbers gathers the points near the center.
      x: clamp(center.x + ((random() + random() + random()) / 3 - 0.5) * SPREAD * 1.5),
      y: clamp(center.y + ((random() + random() + random()) / 3 - 0.5) * SPREAD * 2),
    };
  }),
);

interface Field {
  width: number;
  height: number;
  grid: Grid;
  /** The groups of all points for each node, nearest first. */
  order: number[][];
  /** The share of the votes that each group has on screen, three for each node. */
  shares: Float32Array;
}

const sortByDistance = (x: number, y: number, width: number, height: number) =>
  points
    .map((point) => ({
      ...point,
      distance: Math.hypot(point.x * width - x, point.y * height - y),
    }))
    .toSorted((a, b) => a.distance - b.distance);

const createField = (width: number, height: number): Field => {
  const grid = createGrid(width, height, GAP);

  return {
    width,
    height,
    grid,
    order: grid.nodes.map(({ x, y }) =>
      sortByDistance(x, y, width, height).map(({ group }) => group),
    ),
    shares: new Float32Array(grid.nodes.length * COLORS.length),
  };
};

/** Every dot asks its `k` nearest points for a vote, and takes the color that wins. */
export const NeighborsDemo = () => {
  const { k } = useScene().values;
  const fieldRef = useRef<Field | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const reduceMotion = useReducedMotion() === true;

  const { canvasRef, requestDraw } = useCanvas(({ context, width, height, elapsed }) => {
    const isNew = fieldRef.current?.width !== width || fieldRef.current.height !== height;
    const field = isNew || !fieldRef.current ? createField(width, height) : fieldRef.current;
    const follow = isNew || reduceMotion ? 1 : 1 - Math.exp(-FOLLOW * elapsed);
    let moving = false;
    fieldRef.current = field;

    for (const [index, { x, y }] of field.grid.nodes.entries()) {
      const votes = [0, 0, 0];
      let winner = 0;

      for (const group of field.order[index].slice(0, k)) {
        votes[group] += 1 / k;
      }

      for (const [group, vote] of votes.entries()) {
        const slot = index * COLORS.length + group;
        const change = vote - field.shares[slot];
        field.shares[slot] += change * follow;
        moving ||= Math.abs(change) > 0.01;

        if (field.shares[slot] > field.shares[index * COLORS.length + winner]) {
          winner = group;
        }
      }

      // From a tie between the groups to a clear win.
      const lead = Math.max(0, (field.shares[index * COLORS.length + winner] - 0.34) / 0.66);
      context.fillStyle = COLORS[winner];
      context.globalAlpha = 0.16 + lead * 0.34;
      fillDot(context, x, y, 1 + lead * 3);
    }

    const pointer = { x: pointerRef.current.x * width, y: pointerRef.current.y * height };
    const voters = sortByDistance(pointer.x, pointer.y, width, height).slice(0, k);
    const counts = COLORS.map((_, group) => voters.filter((voter) => voter.group === group).length);
    const winner = counts.indexOf(Math.max(...counts));

    context.lineWidth = 1.5;
    context.globalAlpha = 0.9;

    for (const voter of voters) {
      context.strokeStyle = COLORS[voter.group];
      context.beginPath();
      context.moveTo(pointer.x, pointer.y);
      context.lineTo(voter.x * width, voter.y * height);
      context.stroke();
    }

    const { color, backgroundColor } = getComputedStyle(context.canvas);
    context.globalAlpha = 1;

    for (const { x, y, group } of points) {
      context.fillStyle = backgroundColor;
      fillDot(context, x * width, y * height, 7);
      context.fillStyle = COLORS[group];
      fillDot(context, x * width, y * height, 4.5);
    }

    context.fillStyle = color;
    fillDot(context, pointer.x, pointer.y, 10);
    context.fillStyle = COLORS[winner];
    fillDot(context, pointer.x, pointer.y, 7);

    return moving;
  });

  useEffect(requestDraw, [k, requestDraw]);

  const onPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };
    requestDraw();
  };

  return (
    <DemoFrame caption="Move over the field. The lines show who gets a vote.">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        className="block h-80 w-full touch-pan-y bg-background"
      />
    </DemoFrame>
  );
};
