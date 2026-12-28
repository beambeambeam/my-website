import { useTransform, wrap } from "motion/react";
import type { MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useRef } from "react";

import { GradualBlur } from "@/components/gradual-blur";
import type { Work } from "@/features/selected-work/data";
import { DeckDots } from "@/features/selected-work/deck-dots";
import { useDeck } from "@/features/selected-work/use-deck";

/** Distance between two images, as a multiple of the image height. */
const SPACING = 1.06;

/** Height of the fade at each end. */
const EDGE = "16%";

const EDGE_FADE = `linear-gradient(transparent, #000 ${EDGE}, #000 calc(100% - ${EDGE}), transparent)`;

const BLUR_LAYERS = 4;

interface GalleryImageProps {
  src: string;
  label: string;
  index: number;
  count: number;
  position: MotionValue<number>;
  onSelect: (index: number) => void;
}

const GalleryImage = ({ src, label, index, count, position, onSelect }: GalleryImageProps) => {
  const offset = useTransform(position, (value) => wrap(-count / 2, count / 2, index - value));
  const focus = useTransform(offset, (value) => Math.max(0, 1 - Math.abs(value)));

  const transform = useTransform(
    () =>
      `translateY(${(offset.get() * SPACING * 100).toFixed(3)}%) scale(${(0.94 + focus.get() * 0.06).toFixed(4)})`,
  );

  const imageOpacity = useTransform(focus, [0, 1], [0.4, 1]);

  // Clear by the time the image jumps from one end of the deck to the other.
  const opacity = useTransform(offset, (value) => Math.min(1, count / 2 - Math.abs(value)));

  return (
    <m.button
      type="button"
      aria-label={label}
      style={{ transform, opacity }}
      className="absolute inset-0 cursor-[inherit] overflow-hidden border bg-background will-change-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      onClick={() => {
        onSelect(index);
      }}
      onFocus={(event) => {
        // A press also focuses the image, but it may be the start of a drag.
        if (event.currentTarget.matches(":focus-visible")) {
          onSelect(index);
        }
      }}
    >
      <m.img
        src={src}
        alt=""
        draggable={false}
        style={{ opacity: imageOpacity }}
        className="size-full object-cover will-change-[opacity] [image-rendering:pixelated]"
      />
    </m.button>
  );
};

/** An endless column of the images of one work. */
export const WorkGallery = ({ work }: { work: Work }) => {
  const ref = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const images = [work.coverSrc, ...work.imageSrcs];
  const labels = images.map((_, index) => `image ${index + 1} of ${images.length}`);

  const { position, active, moveTo, handlers } = useDeck({
    ref,
    planeRef,
    layout: "column",
    count: images.length,
    spacing: SPACING,
  });

  return (
    <div
      ref={ref}
      className="relative size-full cursor-grab touch-pinch-zoom select-none active:cursor-grabbing"
      {...handlers}
    >
      <div className="absolute inset-0 overflow-clip" style={{ maskImage: EDGE_FADE }}>
        <div
          ref={planeRef}
          className="absolute top-1/2 left-1/2 aspect-16/10 w-[min(80%,calc(64cqh*1.6))] -translate-1/2"
        >
          {images.map((src, index) => (
            <GalleryImage
              key={src}
              src={src}
              label={`${work.name}, ${labels[index]}`}
              index={index}
              count={images.length}
              position={position}
              onSelect={moveTo}
            />
          ))}
        </div>
        <GradualBlur
          position="top"
          height={EDGE}
          layers={BLUR_LAYERS}
          className="absolute inset-x-0 top-0"
        />
        <GradualBlur
          position="bottom"
          height={EDGE}
          layers={BLUR_LAYERS}
          className="absolute inset-x-0 bottom-0"
        />
      </div>
      <DeckDots
        labels={labels}
        active={active}
        position={position}
        onSelect={moveTo}
        className="absolute inset-y-0 right-1 flex-col justify-center lg:right-4"
      />
    </div>
  );
};
