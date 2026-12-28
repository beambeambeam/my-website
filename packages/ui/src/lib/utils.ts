import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The text and spacing roles from `globals.css`. Without this, `cn` reads text roles as colors and
 * drops them, and does not see that a spacing role replaces another padding.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ["gutter", "inset", "rest"],
      text: ["display", "title", "heading", "lead", "prose", "body", "label", "eyebrow", "caption"],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
