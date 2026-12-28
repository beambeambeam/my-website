import { AsciiOcean } from "@my-website/ui/ascii-ocean";
import { ThemeSky } from "@my-website/ui/components/theme-sky";
import { ThemeToggle } from "@my-website/ui/components/theme-toggle";
import { useHydrated } from "@my-website/ui/hooks/use-hydrated";

/**
 * The 404 page: the whole screen is a pond seen from above. Siren and her mermaids swim in it, over
 * the reflection of the sun or moon.
 */
export const NotFound = () => {
  const hydrated = useHydrated();

  return (
    <main className="fixed inset-0 overflow-hidden">
      {/* Only the browser knows the saved theme and can paint the sky. */}
      {hydrated && <ThemeSky reflected />}
      <AsciiOcean swimmerScale={0.75} className="absolute inset-0 touch-none" />
      {hydrated && (
        <ThemeToggle className="fixed top-0 left-[calc(var(--gutter)-0.375rem)] z-20 xl:hidden" />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 p-gutter">
        <a
          href="/"
          className="pointer-events-auto p-2 underline underline-offset-4 focus-ring hover:text-muted-foreground"
        >
          Go home
        </a>
      </div>
    </main>
  );
};
