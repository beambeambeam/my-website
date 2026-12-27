import { CELL } from "@/features/snow/engine";

interface SnowBankProps {
  /** Highest point of the bank above the edge, in snow pixels. */
  rows: number;
}

/** A pile of pixel snow on the top edge of its positioned parent. `Snowfall` draws it. */
export const SnowBank = ({ rows }: SnowBankProps) => (
  <canvas
    data-snow-bank={rows}
    aria-hidden="true"
    width={0}
    height={0}
    style={{ top: -rows * CELL }}
    className="pointer-events-none absolute left-0 [image-rendering:pixelated]"
  />
);
