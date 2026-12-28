import { sweep } from "@my-website/ui/lib/pixel-sweep";
import type { SweepDirection, SweepSource } from "@my-website/ui/lib/pixel-sweep";
import { cn } from "@my-website/ui/lib/utils";
import { usePresence, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

interface PixelatedSwapProps {
  children: ReactNode;
  /** Returns the shape that the pixel blocks follow. Keep it stable between renders. */
  getSource: (element: HTMLElement) => Promise<SweepSource>;
  /** Width of each pixel step zone, as a multiple of the source unit. */
  stepSize: number;
  /** Duration of the pixel sweep in, in seconds. */
  inDuration: number;
  /** Duration of the pixel sweep out, in seconds. */
  outDuration: number;
  className?: string;
}

/**
 * Builds its content up from bottom to top in colored pixel blocks. Inside `AnimatePresence`, it
 * also breaks the content into pixels from bottom to top on exit. A change halfway turns the sweep
 * around from where it is.
 */
export const PixelatedSwap = ({
  children,
  getSource,
  stepSize,
  inDuration,
  outDuration,
  className,
}: PixelatedSwapProps) => {
  const [isPresent, safeToRemove] = usePresence();
  const safeToRemoveRef = useRef(safeToRemove);
  const contentRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** Share of the content that shows, from 0 to 1. */
  const progressRef = useRef(0);
  const directionRef = useRef<SweepDirection>("up");
  const reduceMotion = useReducedMotion() === true;

  useEffect(() => {
    safeToRemoveRef.current = safeToRemove;
  });

  useEffect(() => {
    const content = contentRef.current;
    const canvas = canvasRef.current;

    const remove = () => {
      safeToRemoveRef.current?.();
    };

    const from = progressRef.current;
    const isSettled = from === (isPresent ? 1 : 0);

    if (!isPresent && (isSettled || reduceMotion || content === null || canvas === null)) {
      remove();
    }

    // Only a full sweep picks a new direction. A partial one goes back the way it came.
    if (from === 0) {
      directionRef.current = "up";
    } else if (from === 1) {
      directionRef.current = "down";
    }

    const stop =
      !isSettled && !reduceMotion && content !== null && canvas !== null
        ? sweep(content, canvas, {
            getSource: async () => await getSource(content),
            direction: directionRef.current,
            reverse: !isPresent,
            from,
            duration: isPresent ? inDuration : outDuration,
            stepSize,
            onUpdate: (progress) => {
              progressRef.current = progress;
            },
            onComplete: isPresent ? undefined : remove,
          })
        : null;

    return () => {
      stop?.();
    };
  }, [isPresent, reduceMotion, getSource, stepSize, inDuration, outDuration]);

  return (
    <span className={cn("relative inline-block align-top", className)}>
      <span ref={contentRef} className="block h-full motion-safe:[clip-path:inset(100%_0_0_0)]">
        {children}
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
    </span>
  );
};
