import { useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

import { useScene } from "@/components/scene";

interface ScrubProps {
  /** The number of the scene that this changes. */
  name: string;
  label: string;
  min: number;
  max: number;
  /** The change for each pixel of a drag, and for each press of an arrow key. */
  step?: number;
  /** Shows after the number, such as `°`. */
  unit?: string;
}

/** A number in the text that the reader drags sideways, or changes with the arrow keys. */
export const Scrub = ({ name, label, min, max, step = 1, unit = "" }: ScrubProps) => {
  const { values, setValue } = useScene();
  const dragRef = useRef<{ x: number; value: number } | null>(null);
  const value = values[name] ?? min;
  const decimals = Number.isInteger(step) ? 0 : 1;
  const format = (number: number) => `${number.toFixed(decimals)}${unit}`;

  const change = (next: number) => {
    const stepped = Math.round(next / step) * step;

    setValue(name, Math.min(max, Math.max(min, stepped)));
  };

  const onPointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, value };
  };

  const onPointerMove = (event: PointerEvent) => {
    if (dragRef.current) {
      change(dragRef.current.value + (event.clientX - dragRef.current.x) * step);
    }
  };

  const onRelease = () => {
    dragRef.current = null;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const targets = new Map([
      ["ArrowRight", value + step],
      ["ArrowUp", value + step],
      ["ArrowLeft", value - step],
      ["ArrowDown", value - step],
      ["PageUp", value + step * 10],
      ["PageDown", value - step * 10],
      ["Home", min],
      ["End", max],
    ]);

    const target = targets.get(event.key);

    if (target !== undefined) {
      event.preventDefault();
      change(target);
    }
  };

  return (
    <span
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- A range input jumps to the pointer on press.
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={format(value)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      onKeyDown={onKeyDown}
      className="inline-grid cursor-ew-resize touch-pan-y text-center font-medium tabular-nums focus-ring transition-colors duration-150 select-none hover:bg-muted active:bg-foreground active:text-background"
    >
      {/* Holds the width of the longest number, so the text around it stays still. */}
      <span className="invisible col-start-1 row-start-1">{format(max)}</span>
      <span className="col-start-1 row-start-1 underline decoration-dotted underline-offset-4">
        {format(value)}
      </span>
    </span>
  );
};
