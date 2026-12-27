import { describe, expect, test } from "vite-plus/test";

import { cutSticker, renderSticker, STICKER_CELLS } from "@/features/stickers/foil";

const START = 11;
const END = 30;
const MIDDLE = 20;

/** A solid blue square logo from `START` to `END`. */
const createLogo = () => {
  const pixels = new Uint8ClampedArray(STICKER_CELLS ** 2 * 4);

  for (let y = START; y <= END; y += 1) {
    for (let x = START; x <= END; x += 1) {
      pixels.set([0, 0, 255, 255], (y * STICKER_CELLS + x) * 4);
    }
  }

  return pixels;
};

const art = cutSticker(createLogo());
const flat = { direction: { x: 1, y: 0 }, pull: 0, light: 0, lifted: false };

const getPixel = (pixels: Uint8ClampedArray, x: number, y: number) => [
  ...pixels.subarray((y * STICKER_CELLS + x) * 4, (y * STICKER_CELLS + x) * 4 + 4),
];

describe("foil sticker", () => {
  test("has a light edge around the logo and nothing past it", () => {
    const pixels = renderSticker(art, flat);
    const [red, green, , alpha] = getPixel(pixels, START - 1, MIDDLE);

    expect(alpha).toBe(255);
    expect(Math.min(red, green)).toBeGreaterThan(150);
    expect(getPixel(pixels, 2, MIDDLE)[3]).toBe(0);
  });

  test("a pull bares the page behind the fold and shows the paper back past it", () => {
    const pixels = renderSticker(art, { ...flat, pull: 16 });
    const [red, green, blue, alpha] = getPixel(pixels, 20, MIDDLE);

    expect(getPixel(pixels, START, MIDDLE)[3]).toBe(0);
    expect(alpha).toBe(255);
    // The paper is not blue like the logo it covers.
    expect(Math.max(red, green, blue) - Math.min(red, green, blue)).toBeLessThan(40);
    expect(getPixel(pixels, 28, MIDDLE)).toEqual(getPixel(renderSticker(art, flat), 28, MIDDLE));
  });

  test("the foil changes when the light moves", () => {
    expect(renderSticker(art, { ...flat, light: 0.5 })).not.toEqual(renderSticker(art, flat));
  });
});
