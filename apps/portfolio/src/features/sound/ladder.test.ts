import { describe, expect, test } from "vite-plus/test";

import { createLadder } from "@/features/sound/ladder";

const run = (count: number, gap: number) => {
  const next = createLadder();

  return Array.from({ length: count }, (_, index) => next(index * gap));
};

describe("createLadder", () => {
  test("climbs to the top, then walks back down and up again", () => {
    const pitches = run(14, 100).map(({ pitch }) => pitch);

    expect(pitches).toEqual([-7, -5, -2, 0, 2, 5, 7, 5, 2, 0, -2, -5, -7, -5]);
  });

  test("marks only the top note", () => {
    const tops = run(12, 100).flatMap(({ isTop }, index) => (isTop ? [index] : []));

    expect(tops).toEqual([6]);
  });

  test("starts over after a pause", () => {
    expect(run(3, 2000)).toEqual(
      Array.from({ length: 3 }, () => ({ pitch: -7, volume: 1, isTop: false })),
    );
  });

  test("gets quieter in a long run, but never silent", () => {
    const volumes = run(40, 100).map(({ volume }) => volume);

    expect(volumes[1]).toBeLessThan(volumes[0]);
    expect(volumes.at(-1)).toBe(0.5);
  });
});
