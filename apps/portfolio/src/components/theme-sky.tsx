import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence } from "motion/react";

import { PixelatedSwap } from "@/components/pixelated/swap";
import { useThemeSwitch } from "@/components/theme-toggle";
import { getImageSource } from "@/lib/pixel-sweep";

/** Pixels per side of the painted image. */
const GRID = 64;

const CENTER = GRID / 2;

type Rgba = [number, number, number, number];

/** Paints one pixel from its cell coordinates, or returns null for a clear pixel. */
type Painter = (x: number, y: number) => Rgba | null;

/** Ordered dither thresholds, so glows fade in pixel steps instead of smooth alpha. */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const dither = (x: number, y: number) => (BAYER[y % 4][x % 4] + 0.5) / 16;

/** Stable noise in [0, 1) for a cell. */
const hash = (x: number, y: number) => {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43_758.5453;

  return value - Math.floor(value);
};

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

const hex = (color: string, alpha = 1): Rgba => [
  Number.parseInt(color.slice(1, 3), 16),
  Number.parseInt(color.slice(3, 5), 16),
  Number.parseInt(color.slice(5, 7), 16),
  Math.round(alpha * 255),
];

/** Picks a palette band for `value` in [0, 1]. */
const band = (palette: string[], value: number) =>
  palette[Math.min(palette.length - 1, Math.floor(clamp(value) * palette.length))];

/** A halo around a disc, in a few dithered alpha steps. */
const glow = (x: number, y: number, distance: number, radius: number, reach: number) => {
  const strength = 1 - (distance - radius) / reach;

  if (strength <= 0) {
    return 0;
  }

  const steps = 4;
  const level = Math.floor(strength ** 2 * steps + dither(x, y) - 0.5);

  return Math.max(level, 0) / steps;
};

const SUN_RADIUS = GRID * 0.27;
const SUN_PALETTE = ["#fffbea", "#fff1a8", "#ffd75e", "#ffb238", "#f2891e"];
const SUN_GLOW = "#ffb238";

/** A bright disc that darkens toward its edge, with granulation and a warm halo. */
const paintSun: Painter = (x, y) => {
  const distance = Math.hypot(x + 0.5 - CENTER, y + 0.5 - CENTER);

  if (distance <= SUN_RADIUS) {
    const edge = (distance / SUN_RADIUS) ** 2.2;

    return hex(band(SUN_PALETTE, edge + (hash(x, y) - 0.5) * 0.18));
  }

  const alpha = glow(x, y, distance, SUN_RADIUS, CENTER - SUN_RADIUS) * 0.7;

  return alpha > 0 ? hex(SUN_GLOW, alpha) : null;
};

const MOON_RADIUS = GRID * 0.25;
const MOON_PALETTE = ["#3b404b", "#5e6471", "#8b909a", "#b7bbc3", "#dcdfe5", "#f3f4f7"];

/** Light comes from the top left, toward the viewer. */
const LIGHT = (() => {
  const [x, y, z] = [-0.45, -0.55, 0.7];
  const length = Math.hypot(x, y, z);

  return [x / length, y / length, z / length];
})();

/** Dark seas, in units of the moon radius from its center. */
const MARIA = [
  { x: -0.28, y: -0.22, radius: 0.34, depth: 0.2 },
  { x: 0.22, y: 0.08, radius: 0.27, depth: 0.16 },
  { x: 0.02, y: 0.42, radius: 0.2, depth: 0.13 },
  { x: -0.42, y: 0.28, radius: 0.17, depth: 0.12 },
];

/** Craters, in units of the moon radius from its center. */
const CRATERS = [
  { x: 0.45, y: -0.4, radius: 0.12 },
  { x: -0.05, y: -0.55, radius: 0.09 },
  { x: 0.5, y: 0.45, radius: 0.1 },
  { x: -0.6, y: -0.05, radius: 0.08 },
  { x: 0.15, y: -0.15, radius: 0.07 },
];

/** A lit sphere with seas and craters. */
const paintMoon: Painter = (x, y) => {
  const dx = (x + 0.5 - CENTER) / MOON_RADIUS;
  const dy = (y + 0.5 - CENTER) / MOON_RADIUS;
  const distance = Math.hypot(dx, dy);

  if (distance > 1) {
    return null;
  }

  const dz = Math.sqrt(1 - distance ** 2);
  const light = Math.max(0, dx * LIGHT[0] + dy * LIGHT[1] + dz * LIGHT[2]);
  let shade = 0.2 + 0.8 * light;

  for (const sea of MARIA) {
    if (Math.hypot(dx - sea.x, dy - sea.y) < sea.radius * (0.85 + hash(x, y) * 0.3)) {
      shade -= sea.depth;
    }
  }

  for (const crater of CRATERS) {
    const offset = Math.hypot(dx - crater.x, dy - crater.y);

    if (offset < crater.radius) {
      // The rim facing the light catches it and the floor sits in shadow.
      const facing = (dx - crater.x) * LIGHT[0] + (dy - crater.y) * LIGHT[1] > 0;
      shade += offset > crater.radius * 0.6 && facing ? 0.1 : -0.12;
    }
  }

  return hex(band(MOON_PALETTE, shade + (hash(x, y) - 0.5) * 0.08));
};

/** Paints the image once and returns it as a data URL. */
const paint = (painter: Painter) => {
  const canvas = document.createElement("canvas");
  canvas.width = GRID;
  canvas.height = GRID;
  const ctx = canvas.getContext("2d");

  if (ctx === null) {
    return "";
  }

  const image = ctx.createImageData(GRID, GRID);

  for (let index = 0; index < GRID * GRID; index += 1) {
    const color = painter(index % GRID, Math.floor(index / GRID));

    if (color !== null) {
      image.data.set(color, index * 4);
    }
  }

  ctx.putImageData(image, 0, 0);

  return canvas.toDataURL();
};

/** Base pixel block size in px. The finest blocks match the pixels of the painted image. */
const SWEEP_UNIT = 60;

const createBody = (painter: Painter) => {
  const src = paint(painter);

  return {
    src,
    getSource: async () => ({ ...(await getImageSource(src)), unit: SWEEP_UNIT }),
  };
};

const BODIES = { sun: createBody(paintSun), moon: createBody(paintMoon) };

/**
 * Large pixel sun by day and moon at night, drawn behind the page so grid lines cross it. A click
 * switches the theme. The old body breaks into pixels, then the new one builds up from pixels.
 */
export const ThemeSky = ({ className }: { className?: string }) => {
  const { glyph, label, toggle } = useThemeSwitch();
  const { src, getSource } = BODIES[glyph];

  return (
    <div className={cn("size-72", className)}>
      {/* Above the page, so it takes clicks. Covers only the disc, not the halo. */}
      <button
        type="button"
        aria-label={label}
        onClick={toggle}
        className="peer absolute inset-[22%] z-10 rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      />
      <div className="absolute inset-0 -z-10 transition-transform duration-300 peer-hover:scale-105">
        <AnimatePresence mode="wait">
          <PixelatedSwap
            key={glyph}
            getSource={getSource}
            stepSize={0.8}
            inDuration={0.6}
            outDuration={0.4}
            className="size-full"
          >
            <img src={src} alt="" className="size-full [image-rendering:pixelated]" />
          </PixelatedSwap>
        </AnimatePresence>
      </div>
    </div>
  );
};
