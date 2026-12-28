import { cn } from "@my-website/ui/lib/utils";
import { createContext, use, useMemo, useState } from "react";
import type { ReactNode } from "react";

interface Cue {
  /** The `to` of the last trigger, or `null` before the first one. */
  name: string | null;
  /** Goes up with every trigger, so a demo can play the same cue again. */
  count: number;
}

interface SceneValue {
  cue: Cue;
  play: (name: string) => void;
}

const SceneContext = createContext<SceneValue | null>(null);

export const useScene = () => {
  const scene = use(SceneContext);

  if (!scene) {
    throw new Error("Put this component inside a <Scene>");
  }

  return scene;
};

/** Connects the triggers in its text to the demo beside them. */
export const Scene = ({ children }: { children: ReactNode }) => {
  const [cue, setCue] = useState<Cue>({ name: null, count: 0 });

  const scene = useMemo(
    () => ({
      cue,
      play: (name: string) => {
        setCue(({ count }) => ({ name, count: count + 1 }));
      },
    }),
    [cue],
  );

  return <SceneContext value={scene}>{children}</SceneContext>;
};

interface TriggerProps {
  /** The cue that the demo in the same scene plays. */
  to: string;
  children: ReactNode;
}

/** A phrase that plays a cue on hover, keyboard focus, click, or tap. */
export const Trigger = ({ to, children }: TriggerProps) => {
  const { cue, play } = useScene();

  return (
    <button
      type="button"
      onPointerEnter={(event) => {
        // A tap also enters, and its click already plays the cue.
        if (event.pointerType === "mouse") {
          play(to);
        }
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) {
          play(to);
        }
      }}
      onClick={() => {
        play(to);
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
