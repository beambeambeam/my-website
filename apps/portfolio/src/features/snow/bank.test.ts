import { describe, expect, test } from "vite-plus/test";

import { brushBank, createBank, landFlake, stepBank } from "@/features/snow/bank";
import { isSnowSeason } from "@/features/snow/season";

describe("isSnowSeason", () => {
  test.each([
    [new Date(2026, 10, 30, 23, 59), false],
    [new Date(2026, 11, 1), true],
    [new Date(2027, 0, 31, 23, 59), true],
    [new Date(2027, 1, 1), false],
  ])("%s gives %s", (date, expected) => {
    expect(isSnowSeason(date)).toBe(expected);
  });
});

describe("bank", () => {
  test("stays within its rows and is lowest at the ends", () => {
    const { heights } = createBank(100, 8, 1);

    expect(Math.max(...heights)).toBeLessThanOrEqual(8);
    expect(heights[0]).toBeLessThan(heights[50]);
    expect(heights[99]).toBeLessThan(heights[50]);
  });

  test("a brush clears the snow under it and leaves the rest", () => {
    const bank = createBank(100, 8, 1);
    const cleared = brushBank(bank, 60, 40);

    expect(bank.heights[50]).toBe(0);
    expect(cleared).toContain(50);
    expect(bank.heights[20]).toBe(bank.rest[20]);
  });

  test("a brush past the end does nothing", () => {
    expect(brushBank(createBank(100, 8, 1), 200, 220)).toEqual([]);
  });

  test("brushed snow grows back", () => {
    const bank = createBank(100, 8, 1);

    brushBank(bank, 50, 50);
    stepBank(bank, 120);

    expect(bank.heights[50]).toBeCloseTo(bank.rest[50], 1);
  });

  test("landed flakes raise a column by one cell at most", () => {
    const bank = createBank(100, 8, 1);

    landFlake(bank, 50, 1);
    landFlake(bank, 50, 1);

    expect(bank.heights[50]).toBeCloseTo(bank.rest[50] + 1);
  });
});
