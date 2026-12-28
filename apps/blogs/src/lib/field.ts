/** A grid of nodes that covers a canvas. A demo has one value at each node. */
export interface Grid {
  cols: number;
  rows: number;
  /** Position of every node in px, row by row. */
  nodes: { x: number; y: number }[];
}

/** Centers the grid. The outer nodes sit on or past the edges, so contours reach them. */
export const createGrid = (width: number, height: number, gap: number): Grid => {
  const cols = Math.ceil(width / gap) + 1;
  const rows = Math.ceil(height / gap) + 1;
  const left = (width - (cols - 1) * gap) / 2;
  const top = (height - (rows - 1) * gap) / 2;

  return {
    cols,
    rows,
    nodes: Array.from({ length: cols * rows }, (_, index) => ({
      x: left + (index % cols) * gap,
      y: top + Math.floor(index / cols) * gap,
    })),
  };
};

/** Strokes the line where the values cross `level`, one grid cell at a time. */
export const strokeContour = (
  context: CanvasRenderingContext2D,
  { cols, rows, nodes }: Grid,
  values: ArrayLike<number>,
  level: number,
) => {
  context.beginPath();

  for (let index = 0; index < cols * (rows - 1); index += 1) {
    if (index % cols < cols - 1) {
      const corners = [index, index + 1, index + cols + 1, index + cols];
      let crossings = 0;

      for (const [side, from] of corners.entries()) {
        const to = corners[(side + 1) % 4];
        const start = values[from] - level;
        const end = values[to] - level;

        if (start < 0 !== end < 0) {
          const part = start / (start - end);
          const x = nodes[from].x + (nodes[to].x - nodes[from].x) * part;
          const y = nodes[from].y + (nodes[to].y - nodes[from].y) * part;

          // Crossings come in pairs: the line enters the cell, then leaves it.
          if (crossings % 2 === 0) {
            context.moveTo(x, y);
          } else {
            context.lineTo(x, y);
          }

          crossings += 1;
        }
      }
    }
  }

  context.stroke();
};

export const fillDot = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) => {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
};
