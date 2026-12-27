import { describe, expect, test } from "vite-plus/test";

import { createOverheadFlake, projectFlake, stepOverheadFlake } from "@/features/snow/overhead";

describe("overhead flake", () => {
  test("shrinks to one cell and nears the center as it falls", () => {
    const flake = { ...createOverheadFlake(100, 100), x: 40, y: -30 };
    const near = projectFlake(flake);
    const landed = projectFlake({ ...flake, depth: 1 });

    expect(near.size).toBeGreaterThan(landed.size);
    expect(landed).toMatchObject({ x: 40, y: -30, size: 1, alpha: 1 });
    expect(near.x).toBeGreaterThan(landed.x);
    expect(near.y).toBeLessThan(landed.y);
  });

  test("lies still on the ground, then melts", () => {
    const flake = { ...createOverheadFlake(100, 100, 1), x: 40 };

    expect(stepOverheadFlake(flake, 0.1)).toBe(true);
    expect(projectFlake(flake).x).toBe(40);
    expect(projectFlake(flake).alpha).toBeLessThan(1);
    expect(stepOverheadFlake(flake, 5)).toBe(false);
  });
});
