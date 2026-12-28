import { cn } from "@my-website/ui/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  LazyMotion,
  domAnimation,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import type { MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";
import type { MouseEvent, RefObject } from "react";

/** Height of the link of one heading, in px. */
const ROW = 24;

/** Marks between two headings, as on a ruler. */
const MARKS_PER_ROW = 3;

/** Length of a mark at the top of the wave, in px. */
const REACH = 72;

/** Length of a mark at rest, in px. */
const REST = { minor: 8, h3: 16, h2: 28 };

/** Half the width of the wave, in px. */
const WAVE = 30;

/** Space between a mark and the name of its heading, in px. */
const NAME_GAP = 12;

/** Quick, with no overshoot, so the wave stays under the pointer. */
const FOLLOW = { visualDuration: 0.12, bounce: 0 };

/** Slower than the wave moves, so it rises and sinks softly. */
const RISE = { visualDuration: 0.25, bounce: 0 };

/** The current heading is the last one above this part of the window. */
const READING_LINE = 0.4;

interface Heading {
  id: string;
  name: string;
  level: "h2" | "h3";
}

/** One wave runs along the whole ruler. Every mark reads its own height from it. */
interface Wave {
  /** Position of the top, in px from the start of the ruler. */
  y: MotionValue<number>;
  /** From 0 for a flat ruler to 1 for a full wave. */
  height: MotionValue<number>;
}

interface MarkProps {
  wave: Wave;
  y: number;
  rest: number;
  isCurrent?: boolean;
  name?: string;
}

const Mark = ({ wave, y, rest, isCurrent = false, name }: MarkProps) => {
  const lift = useTransform(
    () => wave.height.get() * Math.exp(-(((wave.y.get() - y) / WAVE) ** 2)),
  );

  const scaleX = useTransform(lift, (value) => (rest + (REACH - rest) * value) / REACH);
  const nameX = useTransform(scaleX, (value) => value * REACH + NAME_GAP);
  // Cubed, so the name under the pointer stands out from the names beside it.
  const nameOpacity = useTransform(lift, (value) => value ** 3);

  return (
    <span className="relative flex flex-1 items-center">
      <m.span
        style={{ scaleX, width: REACH }}
        className={cn(
          "h-px origin-left transition-colors duration-150",
          isCurrent ? "bg-foreground" : "bg-muted-foreground/50",
        )}
      />
      {name !== undefined && (
        <m.span
          style={{ x: nameX, opacity: nameOpacity }}
          className={cn(
            "pointer-events-none absolute left-0 text-body whitespace-nowrap transition-colors duration-150",
            isCurrent ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {name}
        </m.span>
      )}
    </span>
  );
};

/** The headings of the article, and the one that the reader is in. */
const useHeadings = (articleRef: RefObject<HTMLElement | null>) => {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    const elements = [...(articleRef.current?.querySelectorAll("h2[id], h3[id]") ?? [])];

    const findCurrent = () => {
      const { scrollHeight, clientHeight, scrollTop } = document.documentElement;
      const line = clientHeight * READING_LINE;
      // The last heading may never reach the line, because the page ends first.
      const isAtEnd = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1;

      const current = isAtEnd
        ? elements.at(-1)
        : elements.findLast((element) => element.getBoundingClientRect().top <= line);

      setCurrentId(current?.id ?? null);
    };

    setHeadings(
      elements.map(({ id, textContent, tagName }) => ({
        id,
        name: textContent,
        level: tagName === "H2" ? "h2" : "h3",
      })),
    );
    findCurrent();

    window.addEventListener("scroll", findCurrent, { passive: true });
    window.addEventListener("resize", findCurrent);

    return () => {
      window.removeEventListener("scroll", findCurrent);
      window.removeEventListener("resize", findCurrent);
    };
  }, [articleRef]);

  return { headings, currentId };
};

/**
 * The table of contents, drawn as a ruler on the left line of the page. Long marks are headings. A
 * wave follows the pointer along the ruler and lifts the names of the headings it passes.
 */
export const ContentsRuler = ({ articleRef }: { articleRef: RefObject<HTMLElement | null> }) => {
  const { headings, currentId } = useHeadings(articleRef);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion() === true;
  const pointerY = useMotionValue(0);
  const isRaised = useMotionValue(0);
  const smoothY = useSpring(pointerY, FOLLOW);
  const smoothHeight = useSpring(isRaised, RISE);

  const wave = reduceMotion
    ? { y: pointerY, height: isRaised }
    : { y: smoothY, height: smoothHeight };

  const raise = (y: number) => {
    // A flat ruler has no wave to move, so a new one starts under the pointer.
    if (isRaised.get() === 0) {
      pointerY.jump(y);
      smoothY.jump(y);
    }

    pointerY.set(y);
    isRaised.set(1);
  };

  const flatten = () => {
    isRaised.set(0);
  };

  const onSelect = (event: MouseEvent, id: string) => {
    // A click with a modifier key opens a new tab or window, so the browser handles it.
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();

      void navigate({
        to: ".",
        hash: id,
        replace: true,
        hashScrollIntoView: { behavior: reduceMotion ? "auto" : "smooth" },
      });
    }
  };

  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 hidden xl:block">
      <nav aria-label="Table of contents" className="sticky top-0 flex h-dvh items-center">
        <LazyMotion features={domAnimation}>
          <ol
            onPointerMove={(event) => {
              raise(event.clientY - event.currentTarget.getBoundingClientRect().top);
            }}
            onPointerLeave={flatten}
            className="pointer-events-auto"
          >
            {headings.map(({ id, name, level }, row) => {
              const middle = (row + 0.5) * ROW;
              const isCurrent = id === currentId;

              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-label={name}
                    aria-current={isCurrent ? "location" : undefined}
                    onClick={(event) => {
                      onSelect(event, id);
                    }}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) {
                        raise(middle);
                      }
                    }}
                    onBlur={flatten}
                    style={{ height: ROW, width: REACH + NAME_GAP }}
                    className="flex flex-col focus-ring focus-visible:ring-inset"
                  >
                    <Mark wave={wave} y={middle - ROW / MARKS_PER_ROW} rest={REST.minor} />
                    <Mark
                      wave={wave}
                      y={middle}
                      rest={REST[level]}
                      isCurrent={isCurrent}
                      name={name}
                    />
                    <Mark wave={wave} y={middle + ROW / MARKS_PER_ROW} rest={REST.minor} />
                  </a>
                </li>
              );
            })}
          </ol>
        </LazyMotion>
      </nav>
    </div>
  );
};
