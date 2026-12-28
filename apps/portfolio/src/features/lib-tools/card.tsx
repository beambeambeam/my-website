import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence, LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";

import { PixelatedTextSwap } from "@/components/pixelated/text-swap";
import { toolCategories } from "@/features/lib-tools/data";
import type { Tool } from "@/features/lib-tools/data";
import { PixelatedLogo } from "@/features/lib-tools/pixelated-logo";
import { playNote } from "@/features/sound/sound";
import type { StickerDesign } from "@/features/stickers/sticker";
import { StickerSheet } from "@/features/stickers/sticker-sheet";

const stickers: StickerDesign[] = [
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

/** Volume of the note on hover. Quiet, because the pointer often only passes by. */
const HOVER_LEVEL = 0.4;

/** The tool under the pointer, or the one with focus after a tap or a Tab. */
interface ActiveTool {
  category: string;
  tool: Tool;
}

const toolNames = [
  "these tools",
  ...toolCategories.flatMap((category) => category.tools.map((tool) => tool.name)),
];

/**
 * Keeps the hue of a brand color, but limits its lightness so the name is readable. Dark mode lifts
 * dark colors, such as the purple of C#. Light mode darkens pale ones, such as the cyan of React.
 */
const getNameColor = ({ color }: Tool) =>
  `oklch(from ${color} clamp(var(--min-lightness), l, var(--max-lightness)) c h)`;

export const LibsToolsCard = () => {
  const [active, setActive] = useState<ActiveTool | null>(null);
  const reduceMotion = useReducedMotion() === true;

  const hasActive = active !== null;

  // Safari on iOS can keep the focus on a button after a tap elsewhere, so the blur never comes.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Element && event.target.closest("[data-tool]") !== null)) {
        setActive(null);
      }
    };

    if (hasActive) {
      document.addEventListener("pointerdown", onPointerDown);
    }

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [hasActive]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div>
        <h2 className="sr-only">Libs &amp; Tools</h2>
        {/* The line continues the first line of the page grid. Below xl that column is too narrow. */}
        <div className="grid md:grid-cols-[calc((100%-3px)/4)_minmax(0,1fr)] lg:max-xl:grid-cols-[max-content_minmax(0,1fr)]">
          <StickerSheet
            designs={stickers}
            className="flex flex-col gap-1 px-gutter py-inset max-md:min-h-64 md:pr-0 lg:max-xl:pr-gutter"
          >
            {(sheet) => (
              <>
                <p className="text-eyebrow text-muted-foreground uppercase">I work a lot with</p>
                <div
                  aria-hidden="true"
                  className="grid h-7 overflow-hidden text-title whitespace-nowrap"
                >
                  {toolNames.map((name) => (
                    <span key={name} className="invisible col-start-1 row-start-1">
                      {name}
                    </span>
                  ))}
                  <div className="col-start-1 row-start-1 [--max-lightness:0.52] [--min-lightness:0] dark:[--max-lightness:1] dark:[--min-lightness:0.66]">
                    <AnimatePresence mode="wait">
                      <PixelatedTextSwap
                        key={active?.tool.name ?? "default"}
                        text={active?.tool.name ?? "these tools"}
                        color={active === null ? undefined : getNameColor(active.tool)}
                      />
                    </AnimatePresence>
                  </div>
                </div>
                {sheet}
              </>
            )}
          </StickerSheet>
          <div className="flex flex-col gap-6 border-t px-gutter pt-inset pb-rest md:border-t-0 md:border-l">
            {toolCategories.map((category) => (
              <div key={category.label} className="flex flex-col gap-1.5">
                <h3
                  className={cn(
                    "text-label transition-opacity duration-200",
                    active !== null && active.category !== category.label && "opacity-30",
                  )}
                >
                  {category.label}
                  {/* On phones the title above can be off screen, so the name also shows here. */}
                  {active?.category === category.label && (
                    <span
                      aria-hidden="true"
                      className="ml-2 text-caption text-muted-foreground md:hidden"
                    >
                      {active.tool.name}
                    </span>
                  )}
                </h3>
                <ul className="flex flex-wrap gap-3">
                  {category.tools.map((tool) => (
                    <m.li
                      key={tool.name}
                      className={cn(
                        "size-8 transition-opacity duration-200",
                        active !== null && active.tool.name !== tool.name && "opacity-30",
                      )}
                      whileHover={reduceMotion ? undefined : { scale: 1.1 }}
                      transition={{ duration: 0.15 }}
                      onHoverStart={() => {
                        setActive({ category: category.label, tool });
                        playNote(HOVER_LEVEL);
                      }}
                      onHoverEnd={() => {
                        setActive(null);
                      }}
                    >
                      <button
                        type="button"
                        data-tool
                        aria-label={tool.name}
                        className="block size-full cursor-default focus-ring"
                        onClick={(event) => {
                          // Safari does not focus a button on a click or a tap.
                          event.currentTarget.focus();
                          playNote();
                        }}
                        onFocus={() => {
                          setActive({ category: category.label, tool });
                        }}
                        onBlur={() => {
                          setActive(null);
                        }}
                      >
                        <PixelatedLogo tool={tool} active={active?.tool.name === tool.name} />
                      </button>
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
