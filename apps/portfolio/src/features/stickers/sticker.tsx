import { play } from "@anaarsonist/ruido";
import { getImageSource } from "@my-website/ui/lib/pixel-sweep";
import { cn } from "@my-website/ui/lib/utils";
import { animate, useMotionValueEvent, useReducedMotion } from "motion/react";
import type { AnimationPlaybackControls, MotionValue } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

import { playNote, playPeel } from "@/features/sound/sound";
import { createStickerArt, renderSticker, STICKER_CELLS } from "@/features/stickers/foil";
import type { StickerArt, StickerPose } from "@/features/stickers/foil";

/** Side of one sticker pixel in px. Small enough to keep the logos readable. */
const PIXEL = 2;

const SIZE = STICKER_CELLS * PIXEL;

/** Pull in cells that takes the sticker off the page. */
const DETACH_PULL = 27;

/** Pull in cells of the corner that lifts under the mouse. */
const HOVER_PULL = 14;

/** The top right corner lifts on hover. */
const HOVER_DIRECTION = { x: -Math.SQRT1_2, y: Math.SQRT1_2 };

/** Distance in px that an arrow key moves the sticker. */
const KEY_STEP = PIXEL * 6;

/** Time in seconds that a thrown sticker keeps its release speed. Sets how far it lands. */
const THROW_TIME = 0.15;

/** A pointer that rests longer than this in ms before the release does not throw. */
const REST_TIME = 50;

/** Shortest time in ms between two moves, so a tiny gap does not read as a huge speed. */
const MIN_MOVE_TIME = 8;

/** Pull in cells between two clicks of the glue. A faster drag clicks faster. */
const PEEL_STEP = 1.5;

const KEY_MOVES = new Map([
  ["ArrowLeft", { x: -KEY_STEP, y: 0 }],
  ["ArrowRight", { x: KEY_STEP, y: 0 }],
  ["ArrowUp", { x: 0, y: -KEY_STEP }],
  ["ArrowDown", { x: 0, y: KEY_STEP }],
]);

export interface StickerDesign {
  name: string;
  src: string;
  /** Rotation in radians. */
  tilt: number;
  /** Classes that place the sticker before it is moved. Without them, it starts where it renders. */
  className?: string;
}

interface Point {
  x: number;
  y: number;
}

interface Drag {
  /** Pointer position at the start, in px. */
  pointer: Point;
  /** Sticker position at the start, in px. */
  origin: Point;
  detached: boolean;
  /** Pull in cells at the last click of the glue. */
  peeled: number;
  /** Distance from the start to the last pointer position, in px. */
  offset: Point;
  /** Speed of the last move, in px per second. */
  velocity: Point;
  /** Time of the last move, in ms. */
  movedAt: number;
  /** Share of the drag that the sticker has caught up with, from 0 to 1. */
  follow: number;
}

interface StickerProps {
  design: StickerDesign;
  /** Position of the light on the foil. */
  light: MotionValue<number>;
  zIndex: number;
  /** Called when the visitor takes hold of the sticker. */
  onPick: () => void;
}

/** Returns the position as a share of the free room, so the sticker stays inside on resize. */
const getShare = (position: number, room: number) =>
  room <= 0 ? 0 : Math.min(1, Math.max(0, position / room));

/**
 * A foil sticker inside its positioned parent. A drag first peels it from the far edge. A longer
 * drag takes it off, and it sticks where it is dropped or thrown. It never leaves the parent.
 */
export const Sticker = ({ design, light, zIndex, onPick }: StickerProps) => {
  const { name, src, tilt, className } = design;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const artRef = useRef<StickerArt | null>(null);

  const poseRef = useRef<Omit<StickerPose, "light">>({
    direction: HOVER_DIRECTION,
    pull: 0,
    lifted: false,
  });

  const dragRef = useRef<Drag | null>(null);
  const peelControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const followControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const throwControlsRef = useRef<AnimationPlaybackControls[]>([]);
  /** Position of the thrown sticker. The DOM is a frame behind it. */
  const throwPositionRef = useRef<Point>({ x: 0, y: 0 });
  const [share, setShare] = useState<Point | null>(null);
  const reduceMotion = useReducedMotion() === true;

  const draw = () => {
    const ctx = canvasRef.current?.getContext("2d");

    if (artRef.current !== null && ctx) {
      const pixels = renderSticker(artRef.current, { ...poseRef.current, light: light.get() });
      ctx.putImageData(new ImageData(pixels, STICKER_CELLS, STICKER_CELLS), 0, 0);
    }
  };

  useMotionValueEvent(light, "change", draw);

  const showArt = useEffectEvent((art: StickerArt | null) => {
    artRef.current = art;
    draw();
  });

  const stopThrow = () => {
    for (const controls of throwControlsRef.current) {
      controls.stop();
    }

    throwControlsRef.current = [];
  };

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const { paint } = await getImageSource(src);

      if (!ignore && paint !== undefined) {
        showArt(createStickerArt(paint, tilt));
      }
    };

    void load();

    return () => {
      ignore = true;
      peelControlsRef.current?.stop();
      followControlsRef.current?.stop();

      for (const controls of throwControlsRef.current) {
        controls.stop();
      }
    };
  }, [src, tilt]);

  const setPull = (pull: number) => {
    poseRef.current.pull = pull;
    draw();
  };

  const animatePull = (pull: number) => {
    peelControlsRef.current?.stop();
    peelControlsRef.current = animate(poseRef.current.pull, pull, {
      duration: reduceMotion ? 0 : 0.22,
      ease: "easeOut",
      onUpdate: setPull,
    });
  };

  const moveTo = (element: HTMLElement, position: Point) => {
    const parent = element.offsetParent;

    if (parent !== null) {
      setShare({
        x: getShare(position.x, parent.clientWidth - SIZE),
        y: getShare(position.y, parent.clientHeight - SIZE),
      });
    }
  };

  const land = () => {
    poseRef.current.lifted = false;
    animatePull(0);
  };

  /** Springs the sticker from where it is to where the release speed carries it, then lands it. */
  const throwSticker = (
    element: HTMLElement,
    { origin, offset, follow }: Drag,
    velocity: Point,
  ) => {
    const parent = element.offsetParent;

    if (parent === null || reduceMotion) {
      moveTo(element, { x: origin.x + offset.x, y: origin.y + offset.y });
      land();
      playNote();

      return;
    }

    const room = { x: parent.clientWidth - SIZE, y: parent.clientHeight - SIZE };
    const keepInside = (axis: "x" | "y", value: number) => Math.min(room[axis], Math.max(0, value));

    const position = {
      x: keepInside("x", origin.x + offset.x * follow),
      y: keepInside("y", origin.y + offset.y * follow),
    };

    throwPositionRef.current = position;
    let moving = 2;

    const throwAxis = (axis: "x" | "y") => {
      const end = origin[axis] + offset[axis] + velocity[axis] * THROW_TIME;

      return animate(position[axis], keepInside(axis, end), {
        type: "spring",
        duration: 0.5,
        bounce: 0.2,
        velocity: velocity[axis],
        onUpdate: (value) => {
          position[axis] = keepInside(axis, value);
          moveTo(element, position);
        },
        onComplete: () => {
          moving -= 1;

          if (moving === 0) {
            land();
            playNote();
          }
        },
      });
    };

    throwControlsRef.current = [throwAxis("x"), throwAxis("y")];
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !event.isPrimary) {
      return;
    }

    const element = event.currentTarget;
    element.setPointerCapture(event.pointerId);
    stopThrow();
    // A sticker caught in the air is already off the page, so it follows the pointer at once.
    const caught = poseRef.current.lifted;
    dragRef.current = {
      pointer: { x: event.clientX, y: event.clientY },
      origin: caught
        ? { ...throwPositionRef.current }
        : { x: element.offsetLeft, y: element.offsetTop },
      offset: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      movedAt: event.timeStamp,
      detached: caught,
      peeled: 0,
      follow: caught ? 1 : 0,
    };
    onPick();
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;

    if (drag === null) {
      return;
    }

    const element = event.currentTarget;
    const x = event.clientX - drag.pointer.x;
    const y = event.clientY - drag.pointer.y;

    if (x !== drag.offset.x || y !== drag.offset.y) {
      const seconds = Math.max(event.timeStamp - drag.movedAt, MIN_MOVE_TIME) / 1000;
      drag.velocity = { x: (x - drag.offset.x) / seconds, y: (y - drag.offset.y) / seconds };
      drag.offset = { x, y };
      drag.movedAt = event.timeStamp;
    }

    const follow = () => {
      moveTo(element, {
        x: drag.origin.x + x * drag.follow,
        y: drag.origin.y + y * drag.follow,
      });
    };

    if (!drag.detached) {
      const distance = Math.hypot(x, y);
      const pull = distance / PIXEL;

      if (pull < 1) {
        return;
      }

      peelControlsRef.current?.stop();
      poseRef.current.direction = { x: x / distance, y: y / distance };

      if (pull < DETACH_PULL) {
        // Only glue that comes off for the first time clicks, not a corner that goes back down.
        if (pull >= drag.peeled + PEEL_STEP) {
          drag.peeled = pull;
          playPeel(pull / DETACH_PULL);
        }

        setPull(pull);

        return;
      }

      drag.detached = true;
      play("rip");
      poseRef.current.lifted = true;
      animatePull(0);
    }

    // The sticker is behind the pointer when it comes off, so it catches up.
    followControlsRef.current?.stop();
    followControlsRef.current = animate(drag.follow, 1, {
      duration: reduceMotion ? 0 : 0.15 * (1 - drag.follow),
      ease: "easeOut",
      onUpdate: (value) => {
        drag.follow = value;
        follow();
      },
    });
  };

  const handlePointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;

    if (drag === null) {
      return;
    }

    dragRef.current = null;

    if (!drag.detached) {
      animatePull(0);

      return;
    }

    followControlsRef.current?.stop();
    const isThrown = event.type !== "pointercancel" && event.timeStamp - drag.movedAt <= REST_TIME;
    throwSticker(event.currentTarget, drag, isThrown ? drag.velocity : { x: 0, y: 0 });
  };

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && dragRef.current === null && !poseRef.current.lifted) {
      poseRef.current.direction = HOVER_DIRECTION;
      animatePull(HOVER_PULL);
    }
  };

  const handlePointerLeave = () => {
    if (dragRef.current === null) {
      animatePull(0);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const move = KEY_MOVES.get(event.key);

    if (move !== undefined) {
      event.preventDefault();
      const element = event.currentTarget;
      stopThrow();

      if (dragRef.current === null && poseRef.current.lifted) {
        land();
      }

      onPick();

      // A held key repeats many times a second.
      if (!event.repeat) {
        playNote();
      }

      moveTo(element, { x: element.offsetLeft + move.x, y: element.offsetTop + move.y });
    }
  };

  return (
    <button
      type="button"
      aria-label={`${name} sticker. Move it with the arrow keys.`}
      className={cn(
        "absolute cursor-grab touch-none focus-ring select-none active:cursor-grabbing",
        share === null && className,
      )}
      style={{
        width: SIZE,
        height: SIZE,
        zIndex,
        ...(share !== null && {
          left: `round(down, ${share.x} * (100% - ${SIZE}px), ${PIXEL}px)`,
          top: `round(down, ${share.y} * (100% - ${SIZE}px), ${PIXEL}px)`,
        }),
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        width={STICKER_CELLS}
        height={STICKER_CELLS}
        className="pointer-events-none size-full [image-rendering:pixelated]"
      />
    </button>
  );
};
