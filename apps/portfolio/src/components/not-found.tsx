import { AsciiOcean } from "@my-website/ui/ascii-ocean";
import { Link } from "@tanstack/react-router";

import { ThemeSky } from "@/components/theme-sky";

/**
 * The 404 page: the whole screen is a pond seen from above. Siren and her mermaids swim in it, over
 * the reflection of the sun or moon.
 */
export const NotFound = () => (
  <main className="fixed inset-0 overflow-hidden">
    <ThemeSky reflected />
    <AsciiOcean swimmerScale={0.75} className="absolute inset-0 touch-none" />
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 p-gutter">
      <Link
        to="/"
        className="pointer-events-auto p-2 underline underline-offset-4 focus-ring hover:text-muted-foreground"
      >
        Go home
      </Link>
    </div>
  </main>
);
