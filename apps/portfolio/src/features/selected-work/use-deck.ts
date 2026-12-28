import {
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  wrap,
} from "motion/react";
import type { FocusEvent, PointerEvent, RefObject } from "react";
import { useEffect, useRef, useState } from "react";

import { playNote } from "@/features/sound/sound";

/** Quick to answer, with almost no overshoot. */
const SPRING = { stiffness: 260, damping: 32 };

/** Time each card stays in the center while the deck runs on its own, in ms. */
const HOLD = 2200;

/** Quiet time after the last wheel event before the deck snaps to a card, in ms. */
const WHEEL_SETTLE = 120;

/** How far a flick carries on after the release, in seconds of its speed. */
const FLICK = 0.15;

/** Pointer travel before a press turns into a drag, in px. Below it, the press is a click. */
const DRAG_THRESHOLD = 6;

/** Distance to its target at which the deck counts as settled, in cards. */
const SETTLED = 0.1;

interface Press {
  x: number;
  y: number;
  target: number;
  /** Distance between two cards, in px. */
  pitch: number;
  dragging: boolean;
}

/** How far a drag moves the deck in each layout, in px. */
const LAYOUTS = {
  column: (_dx: number, dy: number) => dy,
  // From the top right to the bottom left, so both axes pull it.
  slope: (dx: number, dy: number) => dy - dx,
};

interface DeckOptions {
  /** Takes the wheel, and stops the deck while it is off screen. */
  ref: RefObject<HTMLElement | null>;
  /** An element the size of one card. */
  planeRef: RefObject<HTMLElement | null>;
  layout: keyof typeof LAYOUTS;
  count: number;
  /** Distance between two cards, as a multiple of the card height. */
  spacing: number;
  /** Stops the deck from running on its own, and keeps it silent. */
  paused?: boolean;
}

/**
 * Drives an endless deck of `count` cards. All input moves one unbounded `target`, counted in
 * cards, and `position` springs after it. Each card that the visitor brings to the center plays a
 * note.
 */
export const useDeck = ({ ref, planeRef, layout, count, spacing, paused = false }: DeckOptions) => {
  const getTravel = LAYOUTS[layout];
  const target = useMotionValue(0);
  const spring = useSpring(target, SPRING);
  const reduceMotion = useReducedMotion() === true;
  const position = reduceMotion ? target : spring;

  const [active, setActive] = useState(0);
  const [settled, setSettled] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const inView = useInView(ref);
  const running = inView && !paused && !hovered && !focused && !reduceMotion;

  const pressRef = useRef<Press | null>(null);
  /** Whether the visitor made the last move. The deck stays silent while it runs on its own. */
  const drivenRef = useRef(false);
  const settleRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useMotionValueEvent(position, "change", (value) => {
    const goal = target.get();

    if (
      drivenRef.current &&
      !paused &&
      Math.round(value) !== Math.round(position.getPrevious() ?? value)
    ) {
      playNote();
    }

    setActive(wrap(0, count, Math.round(value)));
    // Between cards, as in a drag or a scroll, the deck never counts as settled.
    setSettled(Number.isInteger(goal) && Math.abs(goal - value) < SETTLED);
  });

  /**
   * Brings a card to the center the short way around. When the cards repeat every `period`, it
   * takes the nearest copy.
   */
  const moveTo = (index: number, period = count) => {
    clearTimeout(settleRef.current);
    drivenRef.current = true;
    const current = Math.round(target.get());
    target.set(current + wrap(-period / 2, period / 2, index - current));
  };

  useEffect(() => {
    const interval = running
      ? setInterval(() => {
          if (!document.hidden) {
            drivenRef.current = false;
            target.set(Math.round(target.get()) + 1);
          }
        }, HOLD)
      : undefined;

    return () => {
      clearInterval(interval);
    };
  }, [running, target]);

  // React listens to the wheel passively, which cannot stop the page, so this adds its own listener.
  useEffect(() => {
    const element = ref.current;

    const onWheel = (event: WheelEvent) => {
      // A page scroll that only passes over the deck cannot be canceled. Ctrl zooms the page.
      if (!event.cancelable || event.ctrlKey || planeRef.current === null) {
        return;
      }

      event.preventDefault();
      drivenRef.current = true;
      clearTimeout(settleRef.current);

      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;

      target.set(target.get() + delta / (planeRef.current.offsetHeight * spacing));
      settleRef.current = setTimeout(() => {
        target.set(Math.round(target.get()));
      }, WHEEL_SETTLE);
    };

    element?.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      element?.removeEventListener("wheel", onWheel);
      clearTimeout(settleRef.current);
    };
  }, [ref, planeRef, spacing, target]);

  const release = () => {
    if (pressRef.current?.dragging === true) {
      target.set(Math.round(target.get() + target.getVelocity() * FLICK));
    }

    pressRef.current = null;
  };

  const handlers = {
    onPointerEnter: () => {
      setHovered(true);
    },
    onPointerLeave: () => {
      setHovered(false);
      release();
    },
    onFocus: (event: FocusEvent) => {
      // A press also focuses a card. Only keyboard focus should hold the deck.
      setFocused(event.target.matches(":focus-visible"));
    },
    onBlur: () => {
      setFocused(false);
    },
    onPointerDown: (event: PointerEvent) => {
      if (event.button === 0 && planeRef.current !== null) {
        clearTimeout(settleRef.current);
        pressRef.current = {
          x: event.clientX,
          y: event.clientY,
          target: target.get(),
          pitch: planeRef.current.offsetHeight * spacing,
          dragging: false,
        };
      }
    },
    onPointerMove: (event: PointerEvent) => {
      const press = pressRef.current;

      if (press === null) {
        return;
      }

      const dx = event.clientX - press.x;
      const dy = event.clientY - press.y;

      if (!press.dragging && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        press.dragging = true;
        drivenRef.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }

      if (press.dragging) {
        target.set(press.target - getTravel(dx, dy) / press.pitch);
      }
    },
    onPointerUp: release,
    onPointerCancel: release,
  };

  return { position, active, settled, moveTo, handlers };
};
