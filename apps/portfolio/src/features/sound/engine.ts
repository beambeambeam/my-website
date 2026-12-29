import { bind, setTheme, setVolume } from "@anaarsonist/ruido";

import { siteGlass } from "@/features/sound/theme";

export { play, setEnabled, unlock } from "@anaarsonist/ruido";

/** Below the default of 1, so the site stays under music or a call. */
const VOLUME = 0.6;

/** Sets up the theme and binds every `data-ruido` element on the page. */
export const startEngine = () => {
  setTheme(siteGlass);
  setVolume(VOLUME);
  bind();
};
