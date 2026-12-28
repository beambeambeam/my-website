import { play, setEnabled, setTheme, setVolume, unlock } from "@anaarsonist/ruido";

import { createLadder } from "@/features/sound/ladder";
import { siteGlass } from "@/features/sound/theme";

const STORAGE_KEY = "sound";

/** Below the default of 1, so the site stays under music or a call. */
const VOLUME = 0.6;

const nextNote = createLadder();

/** A browser that blocks site data throws on any use of the storage. Sound works without it. */
const withStorage = <Result>(access: (storage: Storage) => Result) => {
  try {
    return access(localStorage);
  } catch {
    return null;
  }
};

/** Sets up the theme and the saved choice. Sound is on until the visitor turns it off. */
export const restoreSound = () => {
  const on = withStorage((storage) => storage.getItem(STORAGE_KEY)) !== "off";

  setTheme(siteGlass);
  setVolume(VOLUME);
  setEnabled(on);

  return on;
};

/** Call it from a click, because the browser only allows audio after one. */
export const saveSound = async (on: boolean) => {
  withStorage((storage) => {
    storage.setItem(STORAGE_KEY, on ? "on" : "off");
  });
  setEnabled(on);

  if (on) {
    await unlock();
    play("success", { emphasis: "subtle" });
  }
};

/** Plays the next note of the run. For things people do many times in a row. */
export const playNote = (level = 1) => {
  const { pitch, volume, isTop } = nextNote(performance.now());

  play("note", { pitch, volume: volume * level, emphasis: isTop ? "strong" : "normal" });
};
