import type { ReactNode } from "react";

interface DemoFrameProps {
  children: ReactNode;
  /** A short note, or the live values of the demo. */
  caption: ReactNode;
}

/** The box around a demo in a post, with a line of text below it. */
export const DemoFrame = ({ children, caption }: DemoFrameProps) => (
  <figure className="my-8 border">
    {children}
    <figcaption className="border-t px-gutter py-3 text-caption text-muted-foreground tabular-nums">
      {caption}
    </figcaption>
  </figure>
);
