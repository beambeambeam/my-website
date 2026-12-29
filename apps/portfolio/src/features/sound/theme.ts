import { defineEffect, defineTheme, glass } from "@anaarsonist/ruido";
import type { EffectNodes } from "@anaarsonist/ruido";
import { room } from "@anaarsonist/ruido/effects";
import { knock, noise, struck, tick } from "@anaarsonist/ruido/layers";

/** Start of each click in the rip, in seconds. They get closer, because the last glue lets go fast. */
const RIP_CLICKS = [0, 0.027, 0.05, 0.069, 0.085, 0.098, 0.109, 0.118];

const glassRoom = room();

let roomNodes: EffectNodes | undefined;

/**
 * The room of the glass theme, built once. Ruido drops the room after a second without sound and
 * computes its whole echo again for the next cue, which costs a few ms in the middle of a move.
 */
const space = defineEffect({
  ...glassRoom,
  build: (context) => (roomNodes ??= glassRoom.build(context)),
});

/**
 * The built-in glass theme with more cues. `note` is a soft glass bar that rings longer than a tap.
 * Notes stack, so a quick run of them builds up a chord. `snow` and `flake` are plain noise with no
 * pitch, so they sound like snow and not like glass. `peel` and `rip` are a foil sticker that comes
 * off: glue does not slide, it sticks and slips, so both are made of short clicks.
 */
export const siteGlass = defineTheme({
  name: "site-glass",
  extends: glass,
  space,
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
    // One slip of the glue: a dry click, the backing that lets go, and a short ring of the foil.
    peel: {
      gain: 2.8,
      room: 0.3,
      retrigger: "stack",
      minInterval: 0.016,
      vary: { pitch: 0.25, level: 0.3, time: 0.3 },
      layers: [
        noise({ frequency: 2600, q: 1.3, attack: 0.001, decay: 0.009, peak: 0.2 }),
        noise({ color: "pink", frequency: 1200, q: 0.8, attack: 0.004, decay: 0.035, peak: 0.12 }),
        noise({ frequency: 5200, q: 14, attack: 0.001, decay: 0.03, peak: 0.1 }),
      ],
    },
    // The rest of the glue at once: a rising zip of clicks, then the foil snaps free.
    rip: {
      gain: 1.8,
      room: 0.5,
      vary: { pitch: 0.08, level: 0.1, time: 0.1 },
      layers: [
        noise({
          color: "pink",
          frequency: 1100,
          glideTo: 3400,
          glideTime: 0.13,
          q: 0.9,
          attack: 0.02,
          decay: 0.17,
          peak: 0.2,
        }),
        RIP_CLICKS.map((offset, index) =>
          noise({
            frequency: 1800 + index * 260,
            q: 1.6,
            attack: 0.001,
            decay: 0.01,
            // Loud and soft clicks take turns, as in a real peel.
            peak: index % 3 === 0 ? 0.26 : 0.13,
            offset,
          }),
        ),
        knock(420, { decay: 0.03, peak: 0.1, offset: 0.128 }),
        noise({ frequency: 5200, q: 12, attack: 0.001, decay: 0.05, peak: 0.12, offset: 0.128 }),
        noise({ frequency: 4100, q: 14, attack: 0.001, decay: 0.06, peak: 0.08, offset: 0.151 }),
      ],
    },
  },
});
