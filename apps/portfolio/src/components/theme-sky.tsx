import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence } from "motion/react";
import { useMemo } from "react";

import { PixelatedSwap } from "@/components/pixelated/swap";
import { useThemeSwitch } from "@/components/theme-toggle";
import { getImageSource } from "@/lib/pixel-sweep";

/** Pixels per side of the painted image. */
const GRID = 64;

const CENTER = GRID / 2;

type Rgba = [number, number, number, number];

/** Paints one pixel from its cell coordinates, or returns null for a clear pixel. */
type Painter = (x: number, y: number) => Rgba | null;

/** Ordered dither thresholds, so colors blend in pixel steps instead of smooth gradients. */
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

const hex = (color: string): Rgba => [
  Number.parseInt(color.slice(1, 3), 16),
  Number.parseInt(color.slice(3, 5), 16),
  Number.parseInt(color.slice(5, 7), 16),
  255,
];

/** Picks a palette band for `value` in [0, 1]. */
const band = (palette: string[], value: number) =>
  palette[Math.min(palette.length - 1, Math.floor(clamp(value) * palette.length))];

const SUN_RADIUS = GRID * 0.25;
const SUN_PALETTE = ["#ffd65c", "#ffc042", "#ffa436", "#f98235", "#e95f35", "#d1463a"];

/** Direction the color deepens. The tilt puts the light at the top left, as on the moon. */
const FADE_ANGLE = Math.PI * 0.35;

/** Distance from the center where the fade ends, in cells. It reaches into the rays. */
const FADE_RADIUS = GRID * 0.34;

/** Share of each color band that dithers into the next. Below 1 leaves a strip of flat color. */
const FADE_BLEND = 0.8;

/** Eight bars, like the rays of the small toggle glyph. Sizes are in cells. */
const RAY_STEP = Math.PI / 4;
const RAY_START = 18.5;
const RAY_END = 25;
const RAY_HALF_WIDTH = 2;

/** How far the fade has gone at an offset from the center, from 0 (gold) to 1 (red). */
const getFade = (dx: number, dy: number) =>
  ((dx * Math.cos(FADE_ANGLE) + dy * Math.sin(FADE_ANGLE)) / FADE_RADIUS + 1) / 2;

/** A disc with rays. One dithered fade from gold to red runs across the whole shape. */
const paintSun: Painter = (x, y) => {
  const dx = x + 0.5 - CENTER;
  const dy = y + 0.5 - CENTER;

  if (Math.hypot(dx, dy) <= SUN_RADIUS) {
    const offset = ((dither(x, y) - 0.5) * FADE_BLEND) / SUN_PALETTE.length;

    return hex(band(SUN_PALETTE, getFade(dx, dy) + offset));
  }

  const angle = Math.round(Math.atan2(dy, dx) / RAY_STEP) * RAY_STEP;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const along = dx * cos + dy * sin;
  const across = dy * cos - dx * sin;

  if (along < RAY_START || along > RAY_END || Math.abs(across) > RAY_HALF_WIDTH) {
    return null;
  }

  // A ray is too small to dither, so it takes the color at its base.
  return hex(band(SUN_PALETTE, getFade(cos * RAY_START, sin * RAY_START)));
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

/** Frames in one loop of the water ripple. Matches the steps of `animate-ripple`. */
const RIPPLE_FRAMES = 32;

const TURN = Math.PI * 2;

/** A drop that lands on the water in each loop. Sizes are in cells. */
const DROP = { x: CENTER - 5, y: CENTER + 4, reach: 32, ringGap: 5, ringHalfWidth: 0.6 };

/** How far the water bends the image, in cells: out from the drop, and in a slow sway. */
const PUSH = 0.6;
const SWAY = 0.5;

/**
 * Turns a painter into its reflection in a pond, seen from straight above. The image wobbles in all
 * directions while two rings spread from a drop. A ring cuts through the body and takes `ringColor`
 * on open water. The frames sit side by side, and every wave makes one whole turn over them, so the
 * loop has no seam.
 */
const reflect =
  (painter: Painter, ringColor: string): Painter =>
  (x, y) => {
    const time = Math.floor(x / GRID) / RIPPLE_FRAMES;
    const column = x % GRID;
    const dx = column + 0.5 - DROP.x;
    const dy = y + 0.5 - DROP.y;
    const distance = Math.hypot(dx, dy);
    const push = Math.sin(TURN * (distance / 9 - time)) * PUSH;
    const swayX = Math.sin(TURN * (y / 15 + time)) * SWAY;
    const swayY = Math.sin(TURN * (column / 17 - time)) * SWAY;
    const fromX = Math.round(column + (dx / distance) * push + swayX);
    const fromY = Math.round(y + (dy / distance) * push + swayY);
    const isInside = Math.min(fromX, fromY) >= 0 && Math.max(fromX, fromY) < GRID;
    const color = isInside ? painter(fromX, fromY) : null;

    const front = time * DROP.reach;

    const isOnRing = [front, front - DROP.ringGap].some(
      (radius) => radius > 0 && Math.abs(distance - radius) < DROP.ringHalfWidth,
    );

    // The rings lose more and more cells as they spread, and are gone when the loop restarts.
    if (!isOnRing || dither(column, y) < time * 1.3 - 0.3) {
      return color;
    }

    return color === null ? hex(ringColor) : null;
  };

/** Paints `frames` images side by side and returns them as one data URL. */
const paint = (painter: Painter, frames = 1) => {
  const canvas = document.createElement("canvas");
  const width = GRID * frames;
  canvas.width = width;
  canvas.height = GRID;
  const ctx = canvas.getContext("2d");

  if (ctx === null) {
    return "";
  }

  const image = ctx.createImageData(width, GRID);

  for (let index = 0; index < width * GRID; index += 1) {
    const color = painter(index % width, Math.floor(index / width));

    if (color !== null) {
      image.data.set(color, index * 4);
    }
  }

  ctx.putImageData(image, 0, 0);

  return canvas.toDataURL();
};

/** Base pixel block size in px. The finest blocks match the pixels of the painted image. */
const SWEEP_UNIT = 60;

const createBody = (painter: Painter, ringColor: string, reflected: boolean) => {
  const shown = reflected ? reflect(painter, ringColor) : painter;
  // The pixel blocks trace one frame.
  const still = paint(shown);

  return {
    src: reflected ? paint(shown, RIPPLE_FRAMES) : still,
    getSource: async () => ({ ...(await getImageSource(still)), unit: SWEEP_UNIT }),
  };
};

/**
 * Large pixel sun by day and moon at night, drawn behind the page so grid lines cross it. A click
 * switches the theme. The old body breaks into pixels, then the new one builds up from pixels.
 * `reflected` shows the body as a rippling reflection in a pond.
 */
export const ThemeSky = ({ reflected = false }: { reflected?: boolean }) => {
  const { glyph, label, toggle } = useThemeSwitch();

  const bodies = useMemo(
    () => ({
      sun: createBody(paintSun, SUN_PALETTE[2], reflected),
      moon: createBody(paintMoon, MOON_PALETTE[2], reflected),
    }),
    [reflected],
  );

  const { src, getSource } = bodies[glyph];

  return (
    <div className="absolute top-2 right-6 size-72 max-xl:hidden">
      {/* Above the page, so it takes clicks. Covers only the disc, not the rays. */}
      <button
        type="button"
        aria-label={label}
        onClick={toggle}
        className="peer absolute inset-[22%] z-10 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      />
      <div
        className={cn(
          "absolute inset-0 -z-10 transition-transform duration-300 peer-hover:scale-105",
          reflected && "opacity-40",
        )}
      >
        <AnimatePresence mode="wait">
          <PixelatedSwap
            key={glyph}
            getSource={getSource}
            stepSize={0.8}
            inDuration={0.6}
            outDuration={0.4}
            className="size-full"
          >
            {reflected ? (
              <span
                className="motion-safe:animate-ripple block size-full [image-rendering:pixelated]"
                style={{
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${RIPPLE_FRAMES * 100}% 100%`,
                }}
              />
            ) : (
              <img src={src} alt="" className="size-full [image-rendering:pixelated]" />
            )}
          </PixelatedSwap>
        </AnimatePresence>
      </div>
    </div>
  );
};
