import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ThemeToggle } from "@my-website/ui/components/theme-toggle";
import { Link, useHydrated, useMatch } from "@tanstack/react-router";

const backClassName =
  "-ml-1 flex min-h-10 w-fit items-center gap-1 text-muted-foreground focus-ring transition-colors duration-150 hover:text-foreground focus-visible:ring-inset";

const backIcon = <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.5} className="size-4" />;

/** Goes one level up: from a post to the list, and from the list to the portfolio. */
export const Header = () => {
  const hydrated = useHydrated();
  const onList = useMatch({ from: "/_frame/", shouldThrow: false }) !== undefined;

  return (
    <header className="flex items-center justify-between border-b px-gutter">
      <nav>
        {onList ? (
          <a href="https://thisisbeam.fyi" className={backClassName}>
            {backIcon}
            Beam’s place
          </a>
        ) : (
          <Link to="/" className={backClassName}>
            {backIcon}
            Home
          </Link>
        )}
      </nav>
      {/* Only the browser knows the saved theme, so the static HTML has no glyph yet. */}
      {hydrated && <ThemeToggle className="-mr-1.5" />}
    </header>
  );
};
