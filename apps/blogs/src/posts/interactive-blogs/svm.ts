export interface Sample {
  x: number;
  y: number;
  /** The side of the street: 1 or -1. */
  side: number;
}

export type Kernel = (a: { x: number; y: number }, b: { x: number; y: number }) => number;

/** The constant lets the line move away from the center, so the solver needs no separate offset. */
const OFFSET = 4;

export const straight: Kernel = (a, b) => a.x * b.x + a.y * b.y + OFFSET;

/** Compares two places by how close they are, so the line can bend around a group. */
export const curved: Kernel = (a, b) => Math.exp(-3 * ((a.x - b.x) ** 2 + (a.y - b.y) ** 2)) + 0.1;

/** How hard the solver tries to put every point on the right side. */
const STRICTNESS = 12;

/**
 * Trains a support vector machine with dual coordinate descent. Each weight says how hard a point
 * pushes on the street, and most points end at 0. Starts from `weights`, so a small change to the
 * data needs only a few rounds.
 */
export const train = (
  samples: Sample[],
  kernel: Kernel,
  weights: number[],
  rounds: number,
): number[] => {
  const next = [...weights];
  const table = samples.map((a) => samples.map((b) => kernel(a, b) * a.side * b.side));

  for (let round = 0; round < rounds; round += 1) {
    for (const [index, row] of table.entries()) {
      let margin = 0;

      for (const [other, weight] of next.entries()) {
        margin += weight * row[other];
      }

      next[index] = Math.min(STRICTNESS, Math.max(0, next[index] + (1 - margin) / row[index]));
    }
  }

  return next;
};

/** 0 in the middle of the street, 1 and -1 at its curbs. */
export const score = (
  place: { x: number; y: number },
  samples: Sample[],
  kernel: Kernel,
  weights: number[],
) => {
  let sum = 0;

  for (const [index, sample] of samples.entries()) {
    if (weights[index] > 0) {
      sum += weights[index] * sample.side * kernel(place, sample);
    }
  }

  return sum;
};
