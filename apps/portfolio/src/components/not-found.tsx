import { AsciiOcean } from "@my-website/ui/ascii-ocean";
import { Link } from "@tanstack/react-router";

import { isSnowSeason } from "@/features/snow/season";
import { Snowfall } from "@/features/snow/snowfall";

const snowing = isSnowSeason(new Date());

/** The 404 page: Siren and her mermaids swim across the whole screen, under snow in season. */
export const NotFound = () => (
  <main className="fixed inset-0 overflow-hidden">
    <AsciiOcean swimmerScale={0.75} className="absolute inset-0 touch-none" />
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 p-6">
      <Link
        to="/"
        className="pointer-events-auto underline underline-offset-4 hover:text-muted-foreground"
      >
        Go home
      </Link>
    </div>
    {snowing && <Snowfall view="above" />}
  </main>
);
