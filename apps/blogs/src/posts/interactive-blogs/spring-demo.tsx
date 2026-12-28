import {
  LazyMotion,
  animate,
  domAnimation,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import { useEffect } from "react";

import { useScene } from "@/components/scene";

const BASE = { stiffness: 200, damping: 20, mass: 1 };

/** Each cue changes one number, so the reader sees what that number does. */
const SPRINGS = new Map([
  ["stiff", { ...BASE, stiffness: 800 }],
  ["loose", { ...BASE, damping: 8 }],
  ["damped", { ...BASE, damping: 40 }],
  ["heavy", { ...BASE, mass: 4 }],
]);

/** Every cue sends the box to the other mark. The track leaves room for it to overshoot. */
export const SpringDemo = () => {
  const { cue } = useScene();
  const reduceMotion = useReducedMotion() === true;
  const progress = useMotionValue(0);
  const x = useTransform(progress, (value) => `${value}%`);
  const spring = SPRINGS.get(cue.name ?? "") ?? BASE;
  const target = cue.count % 2 === 0 ? 0 : 100;

  useEffect(() => {
    if (reduceMotion) {
      progress.jump(target);

      return;
    }

    // A new spring on the same value starts with the speed of the last one.
    animate(progress, target, { type: "spring", ...spring });
  }, [progress, reduceMotion, spring, target]);

  return (
    <figure className="my-8 border">
      <div aria-hidden="true" className="relative h-40 overflow-hidden">
        <div className="absolute inset-y-0 left-1/4 border-l border-dashed" />
        <div className="absolute inset-y-0 right-1/4 border-l border-dashed" />
        <LazyMotion features={domAnimation}>
          <m.div style={{ x }} className="absolute inset-y-0 left-1/4 flex w-1/2 items-center">
            <div className="size-10 -translate-x-1/2 bg-foreground" />
          </m.div>
        </LazyMotion>
      </div>
      <figcaption className="border-t px-gutter py-3 text-caption text-muted-foreground tabular-nums">
        <output className="flex flex-wrap gap-x-6 gap-y-1">
          <span>stiffness {spring.stiffness}</span>
          <span>damping {spring.damping}</span>
          <span>mass {spring.mass}</span>
        </output>
      </figcaption>
    </figure>
  );
};
