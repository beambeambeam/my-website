import { cn } from "@my-website/ui/lib/utils";
import { useMotionValue } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { useState } from "react";

import { Sticker } from "@/features/stickers/sticker";
import type { StickerDesign } from "@/features/stickers/sticker";

/** Pointer travel in px that moves the foil by one full rainbow. */
const LIGHT_TRAVEL = 240;

const designs: StickerDesign[] = [
  {
    name: "TypeScript",
    src: "/statics/tools/color/typescript.svg",
    tilt: -0.14,
    className: "top-16 left-[4%] md:top-[17%] md:left-[5%]",
  },
  {
    name: "React",
    src: "/statics/tools/color/react.svg",
    tilt: 0.1,
    className: "top-18 left-[38%] md:top-[25%] md:left-[47%]",
  },
  {
    name: "Figma",
    src: "/statics/tools/color/figma.svg",
    tilt: 0.16,
    className: "top-16 left-[72%] md:top-[43%] md:left-[3%]",
  },
  {
    name: "Docker",
    src: "/statics/tools/color/docker.svg",
    tilt: -0.08,
    className: "top-39 left-[20%] md:top-[50%] md:left-[46%]",
  },
  {
    name: "Python",
    src: "/statics/tools/color/python.svg",
    tilt: -0.12,
    className: "top-41 left-[54%] md:top-[71%] md:left-[14%]",
  },
];

interface StickerSheetProps {
  children: ReactNode;
  className?: string;
}

/** Holds the foil stickers over its content. The stickers move only inside this box. */
export const StickerSheet = ({ children, className }: StickerSheetProps) => {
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
      {children}
      {designs.map((design) => (
        <Sticker
          key={design.name}
          design={design}
          light={light}
          zIndex={stack.indexOf(design.name) + 1}
          onPick={() => {
            setStack((names) => [...names.filter((name) => name !== design.name), design.name]);
          }}
        />
      ))}
    </div>
  );
};
