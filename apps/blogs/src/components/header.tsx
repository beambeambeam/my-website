import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";

export const Header = () => (
  <header className="border-b px-gutter">
    <nav className="flex items-center gap-6">
      <a
        href="https://thisisbeam.fyi"
        className="-ml-1 flex min-h-10 items-center gap-1 text-muted-foreground focus-ring transition-colors duration-150 hover:text-foreground focus-visible:ring-inset"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.5} className="size-4" />
        Home
      </a>
      <Link
        to="/"
        className="flex min-h-10 items-center font-medium focus-ring transition-colors duration-150 hover:text-muted-foreground focus-visible:ring-inset"
      >
        Blog
      </Link>
    </nav>
  </header>
);
