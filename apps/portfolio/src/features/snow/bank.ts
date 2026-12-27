/** Columns over which a bank rounds off at each end. */
const TAPER = 10;

/** Seconds in which a bank regrows about two thirds of the snow it lost. */
const REGROW_TIME = 14;

/** Columns on each side of the pointer that a brush reaches. */
const BRUSH_REACH = 5;

/** Snow that hangs over the edge below a bank, in rows. */
export const DRAPE_ROWS = 3;

/** A pile of snow along one edge. All sizes are in cells, not in px. */
export interface Bank {
  /** Snow height per column. */
  heights: Float32Array;
  /** The height each column returns to. */
  rest: Float32Array;
  /** Rows that each column hangs over the edge. */
  drape: Uint8Array;
}

/** Three waves added together, from 0 to 1. */
const wave = (column: number, phase: number) =>
  0.5 +
  0.22 * Math.sin(column / 17 + phase) +
  0.16 * Math.sin(column / 7.3 + phase * 2.1) +
  0.12 * Math.sin(column / 31 + phase * 0.7);

/** Builds a full bank with an uneven top, at most `rows` high. `phase` picks the shape. */
export const createBank = (columns: number, rows: number, phase: number): Bank => {
  const rest = Float32Array.from({ length: columns }, (_, column) => {
    const inset = Math.min(1, (Math.min(column, columns - 1 - column) + 1) / TAPER);
    const rounding = Math.sqrt(1 - (1 - inset) ** 2);

    return Math.max(1, rows * (0.5 + 0.5 * wave(column, phase)) * rounding);
  });

  return {
    heights: Float32Array.from(rest),
    rest,
    drape: Uint8Array.from({ length: columns }, (_, column) =>
      Math.max(1, Math.round(DRAPE_ROWS * wave(column * 1.6, phase + 2))),
    ),
  };
};

/** Adds one landed flake that is `size` cells wide. The bank sinks back to rest in `stepBank`. */
export const landFlake = ({ heights, rest }: Bank, column: number, size: number) => {
  const end = Math.min(column + size, heights.length);

  for (let index = Math.max(column, 0); index < end; index += 1) {
    heights[index] = Math.min(heights[index] + 1, rest[index] + 1);
  }
};

/**
 * Clears the snow between two columns, less so toward the ends of the reach. Returns the columns
 * that lost at least one cell of height.
 */
export const brushBank = ({ heights }: Bank, from: number, to: number) => {
  const start = Math.min(from, to);
  const end = Math.max(from, to);
  const last = Math.min(heights.length - 1, Math.floor(end + BRUSH_REACH));
  const cleared: number[] = [];

  for (let column = Math.max(0, Math.ceil(start - BRUSH_REACH)); column <= last; column += 1) {
    const distance = Math.max(start - column, column - end, 0);
    const kept = heights[column] * (distance / BRUSH_REACH) ** 2;

    if (Math.round(kept) < Math.round(heights[column])) {
      cleared.push(column);
    }

    heights[column] = kept;
  }

  return cleared;
};

/** Moves every column toward its rest height. */
export const stepBank = ({ heights, rest }: Bank, dt: number) => {
  const share = 1 - Math.exp(-dt / REGROW_TIME);

  for (let column = 0; column < heights.length; column += 1) {
    heights[column] += (rest[column] - heights[column]) * share;
  }
};
