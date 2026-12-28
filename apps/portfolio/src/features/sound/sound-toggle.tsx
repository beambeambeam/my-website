import { useBind } from "@anaarsonist/ruido/react";
import { VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { restoreSound, saveSound } from "@/features/sound/sound";

/** Turns the sounds of the site on and off. Also binds every `data-ruido` element on the page. */
export const SoundToggle = () => {
  const [on, setOn] = useState(restoreSound);
  useBind();

  return (
    // As wide as the page grid, so the icon lines up with its right gutter.
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto max-w-340">
      <button
        type="button"
        role="switch"
        aria-label="Sound"
        aria-checked={on}
        onClick={() => {
          setOn(!on);
          void saveSound(!on);
        }}
        className="pointer-events-auto fixed top-0 right-[calc(var(--gutter)-0.5rem)] flex size-8 items-center justify-center bg-background text-foreground focus-ring transition-[color,scale] duration-150 hover:text-muted-foreground focus-visible:ring-inset motion-safe:active:scale-95 xl:absolute"
      >
        <HugeiconsIcon
          icon={on ? VolumeHighIcon : VolumeOffIcon}
          strokeWidth={1.5}
          className="size-4"
        />
      </button>
    </div>
  );
};
