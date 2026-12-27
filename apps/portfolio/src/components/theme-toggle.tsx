import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";

/** Side of the glyph box in SVG units. */
const SIZE = 24;

const CENTER = SIZE / 2;

const SUN_RADIUS = 4.5;
const RAY_START = 7.5;
const RAY_END = 10.5;
const RAY_WIDTH = 2;
const RAY_ANGLES = Array.from({ length: 8 }, (_, index) => (index * Math.PI) / 4);

const MOON_RADIUS = 8.5;
const MOON_CUT = { x: 16.5, y: 7.5, radius: 7 };

const isInCircle = (x: number, y: number, cx: number, cy: number, radius: number) =>
  Math.hypot(x - cx, y - cy) <= radius;

const isOnRay = (x: number, y: number, angle: number) => {
  const dx = x - CENTER;
  const dy = y - CENTER;
  const along = dx * Math.cos(angle) + dy * Math.sin(angle);
  const across = -dx * Math.sin(angle) + dy * Math.cos(angle);

  return along >= RAY_START && along <= RAY_END && Math.abs(across) <= RAY_WIDTH / 2;
};

/** Each glyph returns whether a point in SVG units is inside its shape. */
const GLYPHS = {
  sun: (x: number, y: number) =>
    isInCircle(x, y, CENTER, CENTER, SUN_RADIUS) ||
    RAY_ANGLES.some((angle) => isOnRay(x, y, angle)),
  moon: (x: number, y: number) =>
    isInCircle(x, y, CENTER, CENTER, MOON_RADIUS) &&
    !isInCircle(x, y, MOON_CUT.x, MOON_CUT.y, MOON_CUT.radius),
};

type GlyphName = keyof typeof GLYPHS;

/** Samples the glyph at the center of each cell of a `grid` × `grid` grid. Returns an SVG path. */
const getPixelPath = (name: GlyphName, grid: number) => {
  const cell = SIZE / grid;
  const contains = GLYPHS[name];
  let path = "";

  for (let index = 0; index < grid * grid; index += 1) {
    const x = (index % grid) * cell;
    const y = Math.floor(index / grid) * cell;

    if (contains(x + cell / 2, y + cell / 2)) {
      path += `M${x} ${y}h${cell}v${cell}h${-cell}z`;
    }
  }

  return path;
};

interface PixelGlyphProps {
  name: GlyphName;
  /** Pixel cells per side. */
  grid: number;
  className?: string;
}

/** Draws the glyph as pixel art. Spins in when the glyph changes. */
const PixelGlyph = ({ name, grid, className }: PixelGlyphProps) => {
  const reduceMotion = useReducedMotion() === true;

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.svg
        key={name}
        aria-hidden="true"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className={cn("[shape-rendering:crispEdges]", className)}
        initial={reduceMotion ? false : { rotate: -90, scale: 0.4, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={reduceMotion ? undefined : { rotate: 90, scale: 0.4, opacity: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        <path d={getPixelPath(name, grid)} fill="currentColor" />
      </motion.svg>
    </AnimatePresence>
  );
};

/** Shows the moon at night (dark mode) and the sun by day (light mode). A click switches. */
export const useThemeSwitch = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  return {
    glyph: isDark ? ("moon" as const) : ("sun" as const),
    label: isDark ? "Switch to light mode" : "Switch to dark mode",
    toggle: () => {
      setTheme(isDark ? "light" : "dark");
    },
  };
};

/** Small pixel sun or moon button. */
export const ThemeToggle = ({ className }: { className?: string }) => {
  const { glyph, label, toggle } = useThemeSwitch();

  return (
    <button
      type="button"
      aria-label={label}
      onClick={toggle}
      className={cn(
        "flex size-8 items-center justify-center text-foreground transition-colors hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <PixelGlyph name={glyph} grid={12} className="size-5" />
    </button>
  );
};
