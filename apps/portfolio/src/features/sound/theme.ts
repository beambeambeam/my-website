import { defineTheme, glass } from "@anaarsonist/ruido";
import { noise, struck, tick } from "@anaarsonist/ruido/layers";

/**
 * The built-in glass theme with more cues. `note` is a soft glass bar that rings longer than a tap.
 * Notes stack, so a quick run of them builds up a chord. `snow` and `flake` are plain noise with no
 * pitch, so they sound like snow and not like glass.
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
    // One push of a shovel: a muffled swish with grains that crunch in it. Pushes overlap into one
    // long shove, and each one differs, so it does not sound like a loop.
    snow: {
      gain: 2.2,
      room: 0.3,
      retrigger: "stack",
      vary: { pitch: 0.2, level: 0.25, time: 0.2 },
      layers: [
        noise({ color: "pink", frequency: 850, q: 0.7, attack: 0.025, decay: 0.16, peak: 0.16 }),
        noise({ frequency: 1900, q: 1.2, attack: 0.002, decay: 0.014, peak: 0.13, offset: 0.012 }),
        noise({ frequency: 1300, q: 1.4, attack: 0.002, decay: 0.018, peak: 0.15, offset: 0.041 }),
        noise({ frequency: 2400, q: 1.2, attack: 0.002, decay: 0.01, peak: 0.09, offset: 0.067 }),
      ],
    },
    // One clump that lands: a soft pat.
    flake: {
      gain: 4,
      room: 0.3,
      retrigger: "stack",
      minInterval: 0.05,
      vary: { pitch: 0.3, level: 0.4 },
      layers: [
        noise({ color: "pink", frequency: 1100, q: 1, attack: 0.003, decay: 0.022, peak: 0.12 }),
      ],
    },
  },
});
