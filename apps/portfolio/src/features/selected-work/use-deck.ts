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

/** Quick to answer, with almost no overshoot. */
const SPRING = { stiffness: 260, damping: 32 };

/** Time each work stays in the center while the deck runs on its own, in ms. */
const HOLD = 2200;

/** Quiet time after the last wheel event before the deck snaps to a work, in ms. */
const WHEEL_SETTLE = 120;

/** How far a flick carries on after the release, in seconds of its speed. */
const FLICK = 0.15;

/** Pointer travel before a press turns into a drag, in px. Below it, the press is a click. */
const DRAG_THRESHOLD = 6;

/** Distance to its target at which the deck counts as settled, in works. */
const SETTLED = 0.1;

interface Press {
  x: number;
  y: number;
  target: number;
  /** Distance between two works, in px. */
  pitch: number;
  dragging: boolean;
}

/**
 * Drives an endless deck of `count` works. All input moves one unbounded `target`, counted in
 * works, and `position` springs after it. `ref` takes the wheel. `spacing` is the distance between
 * two works, as a multiple of the height of `planeRef`.
 */
export const useDeck = (
  ref: RefObject<HTMLElement | null>,
  planeRef: RefObject<HTMLElement | null>,
  count: number,
  spacing: number,
) => {
  const target = useMotionValue(0);
  const spring = useSpring(target, SPRING);
  const reduceMotion = useReducedMotion() === true;
  const position = reduceMotion ? target : spring;

  const [active, setActive] = useState(0);
  const [settled, setSettled] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const inView = useInView(ref);
  const running = inView && !hovered && !focused && !reduceMotion;

  const pressRef = useRef<Press | null>(null);
  const settleRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useMotionValueEvent(position, "change", (value) => {
    const goal = target.get();

    setActive(wrap(0, count, Math.round(value)));
    // Between works, as in a drag or a scroll, the deck never counts as settled.
    setSettled(Number.isInteger(goal) && Math.abs(goal - value) < SETTLED);
  });

  /** Brings a work to the center the short way around. */
  const moveTo = (index: number) => {
    clearTimeout(settleRef.current);
    const current = Math.round(target.get());
    target.set(current + wrap(-count / 2, count / 2, index - current));
  };

  useEffect(() => {
    const interval = running
      ? setInterval(() => {
          if (!document.hidden) {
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
      clearTimeout(settleRef.current);
      target.set(target.get() + event.deltaY / (planeRef.current.offsetHeight * spacing));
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
        event.currentTarget.setPointerCapture(event.pointerId);
      }

      if (press.dragging) {
        // The deck runs from the top right to the bottom left, so both axes pull it.
        target.set(press.target - (dy - dx) / press.pitch);
      }
    },
    onPointerUp: release,
    onPointerCancel: release,
  };

  return { position, active, settled, moveTo, handlers };
};
