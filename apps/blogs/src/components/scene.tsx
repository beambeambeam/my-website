import { cn } from "@my-website/ui/lib/utils";
import { createContext, use, useMemo, useState } from "react";
import type { ReactNode } from "react";

interface Cue {
  /** The `to` of the last trigger, or `null` before the first one. */
  name: string | null;
  /** Goes up with every trigger, so a demo can play the same cue again. */
  count: number;
}

type Values = Record<string, number>;

interface SceneValue {
  cue: Cue;
  /** The numbers that the reader can drag in the text. */
  values: Values;
  /** Plays a cue. It can also set some of the numbers. */
  play: (name: string, next?: Values) => void;
  setValue: (name: string, value: number) => void;
}

const SceneContext = createContext<SceneValue | null>(null);

export const useScene = () => {
  const scene = use(SceneContext);

  if (!scene) {
    throw new Error("Put this component inside a <Scene>");
  }

  return scene;
};

interface SceneProps {
  /** The first value of each number that a `Scrub` changes. */
  initial?: Values;
  children: ReactNode;
}

const NO_VALUES: Values = {};

/** Connects the triggers and numbers in its text to the demo beside them. */
export const Scene = ({ initial = NO_VALUES, children }: SceneProps) => {
  const [cue, setCue] = useState<Cue>({ name: null, count: 0 });
  const [values, setValues] = useState(initial);

  const scene = useMemo(
    () => ({
      cue,
      values,
      play: (name: string, next?: Values) => {
        setCue(({ count }) => ({ name, count: count + 1 }));
        setValues((current) => ({ ...current, ...next }));
      },
      setValue: (name: string, value: number) => {
        // The numbers no longer match the last trigger, so its highlight goes away.
        setCue(({ count }) => ({ name: null, count }));
        setValues((current) => ({ ...current, [name]: value }));
      },
    }),
    [cue, values],
  );

  return <SceneContext value={scene}>{children}</SceneContext>;
};

interface TriggerProps {
  /** The cue that the demo in the same scene plays. */
  to: string;
  /** Numbers of the scene that change with the cue. */
  set?: Values;
  children: ReactNode;
}

/** A phrase that plays a cue on hover, keyboard focus, click, or tap. */
export const Trigger = ({ to, set, children }: TriggerProps) => {
  const { cue, play } = useScene();

  return (
    <button
      type="button"
      onPointerEnter={(event) => {
        // A tap also enters, and its click already plays the cue.
        if (event.pointerType === "mouse") {
          play(to, set);
        }
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) {
          play(to, set);
        }
      }}
      onClick={() => {
        play(to, set);
      }}
      className={cn(
        "cursor-pointer font-medium underline decoration-dotted underline-offset-4 focus-ring transition-colors duration-150",
        cue.name === to && "bg-foreground text-background",
      )}
    >
      {children}
    </button>
  );
};
