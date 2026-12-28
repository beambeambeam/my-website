import { useCallback, useEffect, useRef } from "react";

export interface CanvasView {
  context: CanvasRenderingContext2D;
  /** Size in CSS px. */
  width: number;
  height: number;
  /** Seconds since the last frame. */
  elapsed: number;
}

/** The longest step of a frame in seconds, so a demo does not jump after a pause. */
const MAX_STEP = 1 / 20;

/** Matches the canvas to its size on screen and clears it. The context draws in CSS px. */
const openView = (canvas: HTMLCanvasElement, elapsed: number): CanvasView | null => {
  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  const { clientWidth: width, clientHeight: height } = canvas;
  const ratio = window.devicePixelRatio;
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  return { context, width, height, elapsed };
};

/**
 * Calls `draw` once for each `requestDraw`, and again on every frame while it returns `true`. A
 * demo at rest costs nothing. It also draws at the start, after a resize, and in a new theme.
 */
export const useCanvas = (draw: (view: CanvasView) => boolean) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    drawRef.current = draw;
  });

  const requestDraw = useCallback(() => {
    let last: number | null = null;

    const tick = (now: number) => {
      const elapsed = last === null ? 1 / 60 : Math.min(MAX_STEP, (now - last) / 1000);
      const view = canvasRef.current && openView(canvasRef.current, elapsed);
      last = now;
      frameRef.current = view && drawRef.current(view) ? requestAnimationFrame(tick) : null;
    };

    frameRef.current ??= requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    // It also calls back once at the start, which draws the first frame.
    const observer = new ResizeObserver(requestDraw);

    if (canvasRef.current) {
      observer.observe(canvasRef.current);
    }

    const themeObserver = new MutationObserver(requestDraw);
    themeObserver.observe(document.documentElement, { attributeFilter: ["class"] });

    return () => {
      observer.disconnect();
      themeObserver.disconnect();

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [requestDraw]);

  return { canvasRef, requestDraw };
};
