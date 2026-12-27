import { useEffect, useRef } from "react";

import { runSnow } from "@/features/snow/engine";
import { runOverheadSnow } from "@/features/snow/overhead";

const runSideSnow = (sky: HTMLCanvasElement) =>
  runSnow(sky, [...document.querySelectorAll<HTMLCanvasElement>("canvas[data-snow-bank]")]);

interface SnowfallProps {
  /**
   * Where the viewer looks from. From the side, snow falls down the screen and lands on every
   * `SnowBank` on the page. From above, it falls away from the viewer and melts.
   */
  view?: "side" | "above";
}

/** Pixel snow over the whole screen. */
export const Snowfall = ({ view = "side" }: SnowfallProps) => {
  const skyRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sky = skyRef.current;
    const run = view === "above" ? runOverheadSnow : runSideSnow;
    const stop = sky === null ? null : run(sky);

    return () => {
      stop?.();
    };
  }, [view]);

  return (
    <canvas
      ref={skyRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-20 [image-rendering:pixelated]"
    />
  );
};
