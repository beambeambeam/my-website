import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence, LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";

import { PixelatedTextSwap } from "@/components/pixelated/text-swap";
import { toolCategories } from "@/features/lib-tools/data";
import type { Tool } from "@/features/lib-tools/data";
import { PixelatedLogo } from "@/features/lib-tools/pixelated-logo";
import { StickerSheet } from "@/features/stickers/sticker-sheet";

interface HoveredTool {
  category: string;
  tool: Tool;
}

const toolNames = [
  "these tools",
  ...toolCategories.flatMap((category) => category.tools.map((tool) => tool.name)),
];

export const LibsToolsCard = () => {
  const [hovered, setHovered] = useState<HoveredTool | null>(null);
  const reduceMotion = useReducedMotion() === true;

  return (
    <LazyMotion features={domAnimation} strict>
      <div>
        <h2 className="sr-only">Libs &amp; Tools</h2>
        <div className="grid md:grid-cols-[max-content_minmax(0,1fr)]">
          <StickerSheet className="flex flex-col gap-1 px-4 py-3 max-md:min-h-64 sm:px-6">
            <p className="text-eyebrow text-muted-foreground uppercase">I work a lot with</p>
            <div
              aria-hidden="true"
              className="grid h-7 overflow-hidden text-title whitespace-nowrap"
            >
              {toolNames.map((name) => (
                <span key={name} className="invisible col-start-1 row-start-1">
                  {name.replaceAll(" ", "-")}
                </span>
              ))}
              <div className="col-start-1 row-start-1">
                <AnimatePresence mode="wait">
                  <PixelatedTextSwap
                    key={hovered?.tool.name ?? "default"}
                    text={(hovered?.tool.name ?? "these tools").replaceAll(" ", "-")}
                    color={hovered?.tool.color}
                  />
                </AnimatePresence>
              </div>
            </div>
          </StickerSheet>
          <div className="flex flex-col border-t md:border-t-0 md:border-l">
            {toolCategories.map((category) => (
              <div
                key={category.label}
                className="flex flex-col gap-1.5 px-4 py-3 last:pb-24 sm:px-6"
              >
                <h3
                  className={cn(
                    "text-label transition-opacity duration-200",
                    hovered !== null && hovered.category !== category.label && "opacity-30",
                  )}
                >
                  {category.label}
                </h3>
                <ul className="flex flex-wrap gap-3">
                  {category.tools.map((tool) => (
                    <m.li
                      key={tool.name}
                      className={cn(
                        "size-8 transition-opacity duration-200",
                        hovered !== null && hovered.tool.name !== tool.name && "opacity-30",
                      )}
                      whileHover={reduceMotion ? undefined : { scale: 1.1 }}
                      transition={{ duration: 0.15 }}
                      onHoverStart={() => {
                        setHovered({ category: category.label, tool });
                      }}
                      onHoverEnd={() => {
                        setHovered(null);
                      }}
                    >
                      <span className="sr-only">{tool.name}</span>
                      <PixelatedLogo tool={tool} active={hovered?.tool.name === tool.name} />
                    </m.li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </LazyMotion>
  );
};
