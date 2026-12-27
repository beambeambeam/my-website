import { DIA_COLORS } from "@my-website/ui/lib/dia-colors";

/** Side of a sticker, in cells. */
export const STICKER_CELLS = 42;

/** Empty cells around the logo. The white edge and the tilt use this room. */
const LOGO_INSET = 6;

/** Width of the white die-cut edge, in cells. */
const EDGE = 3;

/** Minimum cell alpha (0–255) to count as part of the logo. */
const ALPHA_THRESHOLD = 96;

/** Cells between the start of one foil rainbow and the next. */
const FOIL_PERIOD = 40;

const EDGE_COLOR: Rgb = [246, 243, 236];
const BACK_COLOR: Rgb = [226, 221, 210];
const WHITE: Rgb = [255, 255, 255];

/** Ordered dither pattern. It breaks the borders between the foil colors into pixels. */
const DITHER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

type Rgb = [number, number, number];

const FOIL_COLORS = DIA_COLORS.map((color): Rgb => {
  const value = Number.parseInt(color.slice(1), 16);

  return [Math.floor(value / 65_536), Math.floor(value / 256) % 256, value % 256];
});

/** A die-cut sticker: one entry per cell, row by row. Null is outside the sticker. */
export interface StickerArt {
  cells: ({ color: Rgb; edge: boolean } | null)[];
}

export interface StickerPose {
  /** Unit vector that the lifted edge moves along. */
  direction: { x: number; y: number };
  /** Distance the lifted edge has moved, in cells. 0 is flat. */
  pull: number;
  /** Position of the light. A change of 1 moves the foil by one full rainbow. */
  light: number;
  /** Off the page, with a longer shadow. */
  lifted: boolean;
}

/** Cuts a sticker out of RGBA pixels: every cell near an opaque one becomes part of the edge. */
export const cutSticker = (pixels: Uint8ClampedArray): StickerArt => {
  const isLogo = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < STICKER_CELLS &&
    y < STICKER_CELLS &&
    pixels[(y * STICKER_CELLS + x) * 4 + 3] >= ALPHA_THRESHOLD;

  const isNearLogo = (x: number, y: number) => {
    for (let dy = -EDGE; dy <= EDGE; dy += 1) {
      for (let dx = -EDGE; dx <= EDGE; dx += 1) {
        // Skip the corners, so the edge is round.
        if (Math.abs(dx) + Math.abs(dy) < EDGE * 2 && isLogo(x + dx, y + dy)) {
          return true;
        }
      }
    }

    return false;
  };

  return {
    cells: Array.from({ length: STICKER_CELLS ** 2 }, (_, index) => {
      const x = index % STICKER_CELLS;
      const y = Math.floor(index / STICKER_CELLS);

      if (isLogo(x, y)) {
        const [red, green, blue] = pixels.subarray(index * 4, index * 4 + 3);

        return { color: [red, green, blue], edge: false };
      }

      return isNearLogo(x, y) ? { color: EDGE_COLOR, edge: true } : null;
    }),
  };
};

/** Paints a logo at sticker size, tilted by `tilt` radians, and cuts the sticker out of it. */
export const createStickerArt = (
  paint: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  tilt: number,
): StickerArt | null => {
  const canvas = document.createElement("canvas");
  canvas.width = STICKER_CELLS;
  canvas.height = STICKER_CELLS;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  if (ctx === null) {
    return null;
  }

  const size = STICKER_CELLS - LOGO_INSET * 2;
  ctx.translate(STICKER_CELLS / 2, STICKER_CELLS / 2);
  ctx.rotate(tilt);
  ctx.translate(-size / 2, -size / 2);
  paint(ctx, size, size);

  return cutSticker(ctx.getImageData(0, 0, STICKER_CELLS, STICKER_CELLS).data);
};

const mix = (from: Rgb, to: Rgb, amount: number): Rgb => [
  from[0] + (to[0] - from[0]) * amount,
  from[1] + (to[1] - from[1]) * amount,
  from[2] + (to[2] - from[2]) * amount,
];

const getFoilColor = (color: Rgb, edge: boolean, x: number, y: number, light: number): Rgb => {
  const dither = (DITHER[y % 4][x % 4] + 0.5) / 16;
  const position = (x + y * 0.6) / FOIL_PERIOD + light;
  const phase = position - Math.floor(position);
  const band = Math.floor(phase * FOIL_COLORS.length + dither) % FOIL_COLORS.length;
  const tinted = mix(color, FOIL_COLORS[band], edge ? 0.45 : 0.18);

  // One streak of light per rainbow, solid in the middle and dithered at the sides.
  const glint = 1 - Math.abs(phase - 0.5) / 0.12;

  return glint > dither ? mix(tinted, WHITE, edge ? 0.85 : 0.4) : tinted;
};

/**
 * Draws a sticker into RGBA pixels. A pull folds the sticker flat along a line: the part behind the
 * line leaves the page, and its paper back shows mirrored on the other side of the line.
 */
export const renderSticker = (
  { cells }: StickerArt,
  { direction, pull, light, lifted }: StickerPose,
): Uint8ClampedArray<ArrayBuffer> => {
  const output = new Uint8ClampedArray(STICKER_CELLS ** 2 * 4);

  const getCell = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < STICKER_CELLS && y < STICKER_CELLS
      ? cells[y * STICKER_CELLS + x]
      : null;

  const getDistance = (x: number, y: number) => x * direction.x + y * direction.y;

  let start = Infinity;

  for (const [index, cell] of cells.entries()) {
    if (cell !== null) {
      const distance = getDistance(index % STICKER_CELLS, Math.floor(index / STICKER_CELLS));
      start = Math.min(start, distance);
    }
  }

  // The lifted edge lands `pull` past its start, so the fold is halfway.
  const fold = start + pull / 2;

  const isFront = (x: number, y: number) =>
    getCell(x, y) !== null && (pull <= 0 || getDistance(x, y) >= fold);

  const isBack = (x: number, y: number) => {
    const past = getDistance(x, y) - fold;

    return (
      pull > 0 &&
      past >= 0 &&
      getCell(Math.round(x - 2 * past * direction.x), Math.round(y - 2 * past * direction.y)) !==
        null
    );
  };

  const shadow = lifted ? 5 : 2;

  for (let index = 0; index < cells.length; index += 1) {
    const x = index % STICKER_CELLS;
    const y = Math.floor(index / STICKER_CELLS);
    const cell = cells[index];
    let color: Rgb | null = null;

    if (isBack(x, y)) {
      // The paper is darkest at the fold, where it curves away from the light.
      const past = getDistance(x, y) - fold;
      const dither = (DITHER[y % 4][x % 4] + 0.5) / 16;
      color = mix(BACK_COLOR, WHITE, past / 9 > dither ? 0.5 : -0.35);
    } else if (cell !== null && isFront(x, y)) {
      color = getFoilColor(cell.color, cell.edge, x, y, light);

      if (isBack(x - 1, y - 1) || isBack(x, y - 1)) {
        color = mix(color, [0, 0, 0], 0.4);
      }
    }

    if (color !== null) {
      output.set([...color, 255], index * 4);
    } else if (isFront(x, y - shadow) || isBack(x, y - shadow)) {
      output[index * 4 + 3] = lifted ? 70 : 90;
    }
  }

  return output;
};
