import { useEffect, useRef } from "react";

import { runSnow } from "@/features/snow/engine";

/** Pixel snow that falls over the whole screen and lands on every `SnowBank` on the page. */
export const Snowfall = () => {
  const skyRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sky = skyRef.current;
    const banks = document.querySelectorAll<HTMLCanvasElement>("canvas[data-snow-bank]");
    const stop = sky === null ? null : runSnow(sky, [...banks]);

    return () => {
      stop?.();
    };
  }, []);

  return (
    <canvas
      ref={skyRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-20 [image-rendering:pixelated]"
    />
  );
};
