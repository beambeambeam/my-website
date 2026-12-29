import type { CueName, PlayOptions } from "@anaarsonist/ruido";

import { createLadder } from "@/features/sound/ladder";

const STORAGE_KEY = "sound";

/** Shortest time in ms between two pushes of snow. A push lasts longer, so they overlap. */
const SNOW_GAP = 90;

/** Columns of snow in one push that make the loudest sound. */
const FULL_SHOVE = 40;

/** Semitones that the clicks of a peel climb until the sticker is off. */
const PEEL_CLIMB = 7;

const nextNote = createLadder();

/** Null until its chunk loads. The site is silent until then. */
let engine: typeof import("@/features/sound/engine") | null = null;

let enabled = true;
let shoved = 0;
let shovedAt = -Infinity;

/** A browser that blocks site data throws on any use of the storage. Sound works without it. */
const withStorage = <Result>(access: (storage: Storage) => Result) => {
  try {
    return access(localStorage);
  } catch {
    return null;
  }
};

/** Reads the saved choice. Sound is on until the visitor turns it off. */
export const restoreSound = () => {
  enabled = withStorage((storage) => storage.getItem(STORAGE_KEY)) !== "off";

  return enabled;
};

/** Loads the engine in its own chunk, so it does not hold up the first paint. */
export const loadSound = async () => {
  const loaded = await import("@/features/sound/engine");

  loaded.setEnabled(enabled);
  loaded.startEngine();
  engine = loaded;
};

/**
 * Plays a cue. Browsers block audio until the first click or key press, so a cue before that is
 * dropped. The engine would open an audio context and try to resume it for every cue.
 */
export const play = (cue: CueName, options?: PlayOptions) => {
  if (navigator.userActivation.hasBeenActive) {
    engine?.play(cue, options);
  }
};

/** Call it from a click, because the browser only allows audio after one. */
export const saveSound = async (on: boolean) => {
  withStorage((storage) => {
    storage.setItem(STORAGE_KEY, on ? "on" : "off");
  });
  enabled = on;
  engine?.setEnabled(on);

  if (on) {
    await engine?.unlock();
    play("success", { emphasis: "subtle" });
  }
};

/** Plays the next note of the run. For things people do many times in a row. */
export const playNote = (level = 1) => {
  const { pitch, volume, isTop } = nextNote(performance.now());

  play("note", { pitch, volume: volume * level, emphasis: isTop ? "strong" : "normal" });
};

/** Call it for every move that shoves snow. The more columns between two sounds, the louder. */
export const playSnow = (columns: number) => {
  const now = performance.now();

  shoved += columns;

  if (now - shovedAt >= SNOW_GAP) {
    play("snow", { volume: 0.3 + 0.7 * Math.min(1, shoved / FULL_SHOVE) });
    shoved = 0;
    shovedAt = now;
  }
};

/**
 * Plays one click of the glue. `progress` goes from 0, stuck, to 1, off. Most clicks are faint and
 * a few are loud, as in a real sheet of foil.
 */
export const playPeel = (progress: number) => {
  play("peel", { pitch: progress * PEEL_CLIMB, volume: 0.3 + 0.7 * Math.random() ** 2 });
};
