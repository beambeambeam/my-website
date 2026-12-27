import { cn } from "@my-website/ui/lib/utils";
import type { ReactNode } from "react";

interface GridProps {
  children: ReactNode;
  className?: string;
}

/**
 * Lays out blocks with a 1px gap for the lines that each block draws. Two columns below md, eight
 * from md. Padding leaves room for the top and bottom lines. The page draws the left and right
 * edges, so they run the full page height.
 */
export const Grid = ({ children, className }: GridProps) => (
  <div className={cn("grid grid-cols-2 gap-px pt-px pb-px md:grid-cols-8", className)}>
    {children}
  </div>
);
