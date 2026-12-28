interface Dip {
  x: number;
  y: number;
  depth: number;
  size: number;
}

/** Positions are a part of the width and the height. The second dip is the deepest. */
const DIPS: Dip[] = [
  { x: 0.27, y: 0.4, depth: 0.5, size: 0.11 },
  { x: 0.72, y: 0.6, depth: 1, size: 0.15 },
  { x: 0.48, y: 0.78, depth: 0.35, size: 0.1 },
  { x: 0.86, y: 0.18, depth: 0.4, size: 0.1 },
];

const BOWL = { x: 0.62, y: 0.54, steepness: 1.1 };

const getDip = ({ x: dipX, y: dipY, depth, size }: Dip, x: number, y: number) =>
  depth * Math.exp(-((x - dipX) ** 2 + (y - dipY) ** 2) / (2 * size * size));

export const getHeight = (x: number, y: number) => {
  let height = BOWL.steepness * ((x - BOWL.x) ** 2 + (y - BOWL.y) ** 2);

  for (const dip of DIPS) {
    height -= getDip(dip, x, y);
  }

  return height;
};

/** Points uphill, and is longer where the ground is steeper. */
export const getSlope = (x: number, y: number) => {
  const slope = {
    x: 2 * BOWL.steepness * (x - BOWL.x),
    y: 2 * BOWL.steepness * (y - BOWL.y),
  };

  for (const dip of DIPS) {
    const pull = getDip(dip, x, y) / (dip.size * dip.size);
    slope.x += pull * (x - dip.x);
    slope.y += pull * (y - dip.y);
  }

  return slope;
};
