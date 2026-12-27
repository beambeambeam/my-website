import { AnimatePresence, LazyMotion, domAnimation, useTransform, wrap } from "motion/react";
import type { MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useRef } from "react";

import { GradualBlur } from "@/components/gradual-blur";
import { PixelatedTextSwap } from "@/components/pixelated/text-swap";
import { works } from "@/features/selected-work/data";
import type { Work } from "@/features/selected-work/data";
import { useDeck } from "@/features/selected-work/use-deck";

/** Distance between two works, as a multiple of the card height. */
const SPACING = 1.12;

/** How far the center card rises off the plane, in px. */
const LIFT = 24;

/** Fades the deck out at both ends. */
const EDGE_FADE = "linear-gradient(transparent, #000 10rem, #000 calc(100% - 7rem), transparent)";

/** Every layer blurs again on each frame while the deck moves, so this uses half the default. */
const BLUR_LAYERS = 4;

interface DeckCardProps {
  work: Work;
  index: number;
  position: MotionValue<number>;
  onSelect: (index: number) => void;
}

const DeckCard = ({ work, index, position, onSelect }: DeckCardProps) => {
  const offset = useTransform(position, (value) =>
    wrap(-works.length / 2, works.length / 2, index - value),
  );

  const focus = useTransform(offset, (value) => Math.max(0, 1 - Math.abs(value)));

  const transform = useTransform(
    () =>
      `translate3d(0, ${(offset.get() * SPACING * 100).toFixed(3)}%, ${(focus.get() * LIFT).toFixed(2)}px)`,
  );

  const coverOpacity = useTransform(focus, [0, 1], [0.4, 1]);

  // Clear by the time the card jumps from one end of the deck to the other.
  const opacity = useTransform(offset, (value) => Math.min(1, works.length / 2 - Math.abs(value)));

  const select = () => {
    onSelect(index);
  };

  return (
    <m.button
      type="button"
      aria-label={`${work.name}: ${work.description}`}
      style={{ transform, opacity }}
      className="absolute inset-0 cursor-[inherit] overflow-hidden border bg-background shadow-2xl will-change-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      onClick={select}
      onFocus={(event) => {
        // A press also focuses the card, but it may be the start of a drag.
        if (event.currentTarget.matches(":focus-visible")) {
          select();
        }
      }}
    >
      {/* On its own layer, so dimming never repaints the cover. */}
      <m.img
        src={work.coverSrc}
        alt=""
        draggable={false}
        style={{ opacity: coverOpacity }}
        className="size-full object-cover will-change-[opacity] [image-rendering:pixelated]"
      />
    </m.button>
  );
};

interface DeckDotProps {
  work: Work;
  index: number;
  active: boolean;
  position: MotionValue<number>;
  onSelect: (index: number) => void;
}

/** A square that stretches into a bar as its work nears the center. */
const DeckDot = ({ work, index, active, position, onSelect }: DeckDotProps) => {
  const focus = useTransform(position, (value) =>
    Math.max(0, 1 - Math.abs(wrap(-works.length / 2, works.length / 2, index - value))),
  );

  const scaleX = useTransform(focus, [0, 1], [0.375, 1]);
  const opacity = useTransform(focus, [0, 1], [0.3, 1]);

  return (
    <button
      type="button"
      aria-label={`Show ${work.name}`}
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

/** An endless deck of works on a tilted plane. The heading names the work in the center. */
export const SelectedWorkCard = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);

  const { position, active, settled, moveTo, handlers } = useDeck(
    sectionRef,
    planeRef,
    works.length,
    SPACING,
  );

  const { name, description } = works[active];

  return (
    <LazyMotion features={domAnimation} strict>
      <section
        ref={sectionRef}
        aria-labelledby="selected-work"
        className="relative h-112 touch-pinch-zoom sm:h-136 lg:absolute lg:inset-0 lg:h-auto"
        {...handlers}
      >
        {/* The mask fades the blurred ends. It also keeps the blur off the sun and moon behind. */}
        <div
          className="absolute inset-0 cursor-grab overflow-clip select-none perspective-distant active:cursor-grabbing"
          style={{ maskImage: EDGE_FADE }}
        >
          <div
            ref={planeRef}
            className="absolute top-[60%] left-[56%] aspect-16/10 w-[74%] max-w-136 -translate-1/2 rotate-x-35 rotate-z-22 transform-3d lg:top-[56%]"
          >
            {works.map((work, index) => (
              <DeckCard
                key={work.name}
                work={work}
                index={index}
                position={position}
                onSelect={moveTo}
              />
            ))}
          </div>
          <GradualBlur
            position="top"
            height="9rem"
            layers={BLUR_LAYERS}
            className="absolute inset-x-0 top-0"
          />
          <GradualBlur height="7rem" layers={BLUR_LAYERS} className="absolute inset-x-0 bottom-0" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-1 px-4 pt-6 sm:px-6">
          <div className="flex items-center justify-between">
            <h2 id="selected-work" className="text-eyebrow text-muted-foreground uppercase">
              Selected Work
            </h2>
            {/* The negative margins line the squares up with the text, not their larger hit areas. */}
            <div className="pointer-events-auto -my-1 -mr-1 flex">
              {works.map((work, index) => (
                <DeckDot
                  key={work.name}
                  work={work}
                  index={index}
                  active={index === active}
                  position={position}
                  onSelect={moveTo}
                />
              ))}
            </div>
          </div>
          {/* The label of each card already has this text. */}
          <div aria-hidden="true">
            {/* Both leave as soon as the deck moves, and arrive together once it settles. */}
            <AnimatePresence mode="wait">
              {settled && (
                <div key={name}>
                  <div className="h-7 text-title">
                    <PixelatedTextSwap text={name} />
                  </div>
                  <m.p
                    className="max-w-44 text-muted-foreground sm:max-w-72"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.3, ease: "easeOut" } }}
                    exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeOut" } }}
                  >
                    {description}
                  </m.p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
};
