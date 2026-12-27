import { cn } from "@my-website/ui/lib/utils";
import type { ReactNode } from "react";

/** Whole class names, so Tailwind can find them. A wide block fills the row below md. */
const colSpans = {
  1: "col-span-1",
  2: "col-span-full md:col-span-2",
  4: "col-span-full md:col-span-4",
  8: "col-span-full",
};

const rowSpans = { 1: "row-span-1", 3: "row-span-3" };

interface BlockProps {
  children?: ReactNode;
  /** Grid columns the block spans from md. */
  cols?: keyof typeof colSpans;
  /** Grid rows the block spans. */
  rows?: keyof typeof rowSpans;
  className?: string;
}

/**
 * Draws its grid lines as an outline in the gap around it. The block stays transparent, so what
 * sits behind the page, like the sun, shows through between the lines.
 */
export const Block = ({ children, cols = 1, rows = 1, className }: BlockProps) => (
  <div className={cn("min-w-0 outline outline-border", colSpans[cols], rowSpans[rows], className)}>
    {children}
  </div>
);
