import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence, LazyMotion, domAnimation, useTransform, wrap } from "motion/react";
import type { MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { lazy, Suspense, useRef, useState } from "react";

import { GradualBlur } from "@/components/gradual-blur";
import { PixelatedGradient } from "@/components/pixelated/gradient";
import { PixelatedTextSwap } from "@/components/pixelated/text-swap";
import { works } from "@/features/selected-work/data";
import type { Work } from "@/features/selected-work/data";
import { DeckDots } from "@/features/selected-work/deck-dots";
import { useDeck } from "@/features/selected-work/use-deck";
import { play } from "@/features/sound/sound";

/** Loads on the first open, because most visits never need it. */
const WorkDialog = lazy(async () => {
  const { WorkDialog: Dialog } = await import("@/features/selected-work/dialog");

  return { default: Dialog };
});

/** Every work twice, so the endless deck has enough cards to reach past both ends. */
const cards = ["first", "second"].flatMap((copy) =>
  works.map((work) => ({ key: `${copy} ${work.name}`, work })),
);

/** Distance between two works, as a multiple of the card height. */
const SPACING = 1.12;

/** How far the center card rises off the plane, in px. */
const LIFT = 24;

/** Fades the deck out at both ends. */
const EDGE_FADE = "linear-gradient(transparent, #000 10rem, #000 calc(100% - 7rem), transparent)";

/** Every layer blurs again on each frame while the deck moves, so this uses half the default. */
const BLUR_LAYERS = 4;

/** Size of the pixel blocks behind a cover, in px. */
const BACKDROP_CELL = 7;

interface DeckCardProps {
  work: Work;
  index: number;
  position: MotionValue<number>;
  /** Brings the card to the center. */
  onSelect: (index: number) => void;
  onOpen: () => void;
}

const DeckCard = ({ work, index, position, onSelect, onOpen }: DeckCardProps) => {
  const offset = useTransform(position, (value) =>
    wrap(-cards.length / 2, cards.length / 2, index - value),
  );

  const focus = useTransform(offset, (value) => Math.max(0, 1 - Math.abs(value)));

  const transform = useTransform(
    () =>
      `translate3d(0, ${(offset.get() * SPACING * 100).toFixed(3)}%, ${(focus.get() * LIFT).toFixed(2)}px)`,
  );

  const coverOpacity = useTransform(focus, [0, 1], [0.4, 1]);

  // Clear by the time the card jumps from one end of the deck to the other.
  const opacity = useTransform(offset, (value) => Math.min(1, cards.length / 2 - Math.abs(value)));

  return (
    <m.button
      type="button"
      // The second copy of a work would only repeat it for the keyboard.
      tabIndex={index < works.length ? 0 : -1}
      aria-label={`${work.name}: ${work.description}`}
      style={{ transform, opacity }}
      className="absolute inset-0 cursor-zoom-in overflow-hidden border bg-background shadow-2xl focus-ring will-change-transform"
      onClick={() => {
        onSelect(index);
        onOpen();
      }}
      onFocus={(event) => {
        // A press also focuses the card, but it may be the start of a drag.
        if (event.currentTarget.matches(":focus-visible")) {
          onSelect(index);
        }
      }}
    >
      {/* On its own layer, so dimming never repaints the cover. */}
      <m.div style={{ opacity: coverOpacity }} className="size-full will-change-[opacity]">
        <PixelatedGradient {...work.backdrop} cell={BACKDROP_CELL} />
        <img
          src={work.coverSrc}
          alt=""
          // Every cover is 1440 × 900. This reserves its space before it loads.
          width={1440}
          height={900}
          draggable={false}
          className={cn("absolute max-w-none shadow-2xl ring-1 ring-black/10", work.coverClassName)}
        />
      </m.div>
    </m.button>
  );
};

/** An endless deck of works on a tilted plane. The heading names the work in the center. */
export const SelectedWorkCard = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  /** The work in the dialog. It stays set while the dialog closes. */
  const [opened, setOpened] = useState<Work | null>(null);

  const { position, active, settled, moveTo, handlers } = useDeck({
    ref: sectionRef,
    planeRef,
    layout: "slope",
    count: cards.length,
    spacing: SPACING,
    paused: open,
  });

  const { name, description } = cards[active].work;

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
            {cards.map(({ key, work }, index) => (
              <DeckCard
                key={key}
                work={work}
                index={index}
                position={position}
                onSelect={moveTo}
                onOpen={() => {
                  setOpened(work);
                  setOpen(true);
                  play("open");
                }}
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
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-1 px-gutter pt-inset">
          <div className="flex items-center justify-between">
            <h2 id="selected-work" className="text-eyebrow text-muted-foreground uppercase">
              Selected Work
            </h2>
            {/* The negative margins line the squares up with the text, not their larger hit areas. */}
            <DeckDots
              labels={works.map((work) => work.name)}
              active={active % works.length}
              position={position}
              onSelect={(index) => {
                moveTo(index, works.length);
              }}
              className="pointer-events-auto -my-1 -mr-1"
            />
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
      {opened !== null && (
        <Suspense>
          <WorkDialog
            work={opened}
            open={open}
            onOpenChange={(next) => {
              // Every way to close it ends here: the button, Escape, and a click outside.
              play(next ? "open" : "close");
              setOpen(next);
            }}
          />
        </Suspense>
      )}
    </LazyMotion>
  );
};
