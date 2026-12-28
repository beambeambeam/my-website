import { cn } from "@my-website/ui/lib/utils";
import { useMotionValue } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { useState } from "react";

import { Sticker } from "@/features/stickers/sticker";
import type { StickerDesign } from "@/features/stickers/sticker";

/** Pointer travel in px that moves the foil by one full rainbow. */
const LIGHT_TRAVEL = 240;

interface StickerSheetProps {
  designs: StickerDesign[];
  /** Places the stickers inside the content. */
  children: (stickers: ReactNode[]) => ReactNode;
  className?: string;
}

/** Holds the foil stickers over its content. The stickers move only inside this box. */
export const StickerSheet = ({ designs, children, className }: StickerSheetProps) => {
  const light = useMotionValue(0);
  /** Sticker names from back to front. */
  const [stack, setStack] = useState(() => designs.map((design) => design.name));

  const handlePointerMove = (event: PointerEvent) => {
    light.set((event.clientX + event.clientY * 0.6) / LIGHT_TRAVEL);
  };

  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      onPointerMove={handlePointerMove}
    >
      {children(
        designs.map((design) => (
          <Sticker
            key={design.name}
            design={design}
            light={light}
            zIndex={stack.indexOf(design.name) + 1}
            onPick={() => {
              setStack((names) => [...names.filter((name) => name !== design.name), design.name]);
            }}
          />
        )),
      )}
    </div>
  );
};
