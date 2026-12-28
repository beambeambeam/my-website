import { defineTheme, glass } from "@anaarsonist/ruido";
import { struck, tick } from "@anaarsonist/ruido/layers";

/**
 * The built-in glass theme with one more cue: `note`, a soft glass bar that rings longer than a
 * tap. Notes stack, so a quick run of them builds up a chord.
 */
export const siteGlass = defineTheme({
  name: "site-glass",
  extends: glass,
  cues: {
    note: {
      room: 1.6,
      retrigger: "stack",
      minInterval: 0.045,
      vary: { level: 0.1 },
      layers: [
        struck({ frequency: 1174.66, decay: 0.4, peak: 0.06, shimmer: 6, hardness: 0 }),
        tick(3600, { peak: 0.05, from: "normal" }),
        // The end of a run: an octave below for weight, then a fifth above as the reward.
        struck({ frequency: 587.33, decay: 0.6, peak: 0.05, hardness: 0, from: "strong" }),
        struck({
          frequency: 1760,
          decay: 0.7,
          peak: 0.03,
          offset: 0.08,
          hardness: 0,
          from: "strong",
        }),
      ],
    },
  },
});
