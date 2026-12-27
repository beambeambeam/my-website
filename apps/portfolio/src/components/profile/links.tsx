import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

import { PixelatedSwap } from "@/components/pixelated/swap";
import { getElementSource } from "@/lib/pixel-sweep";

interface Link {
  label: string;
  text: string;
  /** Without it, the row goes nowhere. */
  href?: string;
}

const links: Link[] = [
  {
    label: "GitHub",
    text: "github.com/beambeambeam",
    href: "https://github.com/beambeambeam",
  },
  {
    label: "LinkedIn",
    text: "/in/supawit-marayat",
    href: "https://linkedin.com/in/supawit-marayat/",
  },
  {
    label: "Email",
    text: "supawitmarayat@gmail.com",
    href: "mailto:supawitmarayat@gmail.com",
  },
  { label: "Resume", text: "Soon" },
];

/** Base pixel block size in px. */
const SWEEP_UNIT = 14;

const getSquareSource = async (element: HTMLElement) => await getElementSource(element, SWEEP_UNIT);

/** On hover or keyboard focus, the text slides over and a square builds up in pixels before it. */
const ProfileLink = ({ label, text, href }: Link) => {
  const [active, setActive] = useState(false);

  return (
    <a
      href={href}
      {...(href?.startsWith("http") === true && { target: "_blank", rel: "noreferrer" })}
      onPointerEnter={() => {
        setActive(true);
      }}
      onPointerLeave={() => {
        setActive(false);
      }}
      onFocus={(event) => {
        setActive(event.currentTarget.matches(":focus-visible"));
      }}
      onBlur={() => {
        setActive(false);
      }}
      className={cn(
        "relative flex min-w-0 flex-1 items-center px-4 py-1.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset sm:px-6 md:py-0 lg:max-xl:pr-1",
        href === undefined && "cursor-default",
      )}
    >
      <span aria-hidden="true" className="absolute h-3.5">
        <AnimatePresence>
          {active && (
            <PixelatedSwap
              getSource={getSquareSource}
              stepSize={0.35}
              inDuration={0.3}
              outDuration={0.2}
              className="size-3.5"
            >
              <svg viewBox="0 0 14 14" className="size-full">
                <rect width="14" height="14" fill="currentColor" />
              </svg>
            </PixelatedSwap>
          )}
        </AnimatePresence>
      </span>
      <span
        className={cn(
          "truncate text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none lg:max-xl:text-caption",
          active && "max-w-[calc(100%-1.5rem)] translate-x-6",
        )}
      >
        <span className="font-medium text-foreground">{label}</span> {text}
      </span>
    </a>
  );
};

export const ProfileLinks = () => (
  <div className="flex h-full flex-col gap-1 py-3">
    <h2 className="px-4 text-eyebrow text-muted-foreground uppercase sm:px-6">Links</h2>
    <ul className="group/list flex flex-1 flex-col">
      {links.map((link) => (
        <li
          key={link.label}
          className="flex flex-1 transition-opacity duration-200 group-hover/list:not-hover:opacity-30"
        >
          <ProfileLink {...link} />
        </li>
      ))}
    </ul>
  </div>
);
