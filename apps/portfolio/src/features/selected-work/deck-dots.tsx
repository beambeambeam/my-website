import { cn } from "@my-website/ui/lib/utils";
import { useTransform, wrap } from "motion/react";
import type { MotionValue } from "motion/react";
import * as m from "motion/react-m";

interface DeckDotProps {
  label: string;
  index: number;
  count: number;
  active: boolean;
  position: MotionValue<number>;
  onSelect: (index: number) => void;
}

/** A square that stretches into a bar as its card nears the center. */
const DeckDot = ({ label, index, count, active, position, onSelect }: DeckDotProps) => {
  const focus = useTransform(position, (value) =>
    Math.max(0, 1 - Math.abs(wrap(-count / 2, count / 2, index - value))),
  );

  const scaleX = useTransform(focus, [0, 1], [0.375, 1]);
  const opacity = useTransform(focus, [0, 1], [0.3, 1]);

  return (
    <button
      type="button"
      aria-label={`Show ${label}`}
      aria-current={active}
      className="flex size-6 cursor-pointer items-center justify-center focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      onClick={() => {
        onSelect(index);
      }}
    >
      <m.span
        style={{ scaleX, opacity }}
        className="h-1.5 w-4 bg-foreground will-change-[transform,opacity]"
      />
    </button>
  );
};

interface DeckDotsProps {
  /** One unique name per card. */
  labels: string[];
  active: number;
  position: MotionValue<number>;
  onSelect: (index: number) => void;
  className?: string;
}

/** Shows which card is in the center, and moves with the deck. A click brings a card there. */
export const DeckDots = ({ labels, active, position, onSelect, className }: DeckDotsProps) => (
  <div className={cn("flex", className)}>
    {labels.map((label, index) => (
      <DeckDot
        key={label}
        label={label}
        index={index}
        count={labels.length}
        active={index === active}
        position={position}
        onSelect={onSelect}
      />
    ))}
  </div>
);
