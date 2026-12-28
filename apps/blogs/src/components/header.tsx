import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useMatch } from "@tanstack/react-router";

const backClassName =
  "-ml-1 flex min-h-10 w-fit items-center gap-1 text-muted-foreground focus-ring transition-colors duration-150 hover:text-foreground focus-visible:ring-inset";

const backIcon = <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.5} className="size-4" />;

/** Goes one level up: from a post to the list, and from the list to the portfolio. */
export const Header = () => {
  const onList = useMatch({ from: "/", shouldThrow: false }) !== undefined;

  return (
    <header className="border-b px-gutter">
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
    </header>
  );
};
