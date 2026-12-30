import { email, links as profileLinks } from "@my-website/resume/resume.json";
import { PixelatedSwap } from "@my-website/ui/components/pixelated-swap";
import { getElementSource } from "@my-website/ui/lib/pixel-sweep";
import { cn } from "@my-website/ui/lib/utils";
import { AnimatePresence } from "motion/react";
import { useState } from "react";

interface Link {
  label: string;
  text: string;
  /** Without it, the row goes nowhere, so it does not react to the pointer. */
  href?: string;
  /** The file name to save as. Without it, the link opens. */
  download?: string;
}

const links: Link[] = [
  ...profileLinks.map(({ label, text, url }) => ({ label, text, href: url })),
  { label: "Email", text: email, href: `mailto:${email}` },
  {
    label: "Resume",
    text: "/resume.pdf",
    href: "/resume.pdf",
    download: "supawit-marayat-resume.pdf",
  },
  { label: "CV", text: "/cv.pdf", href: "/cv.pdf" },
];

/** Base pixel block size in px. */
const SWEEP_UNIT = 14;

const getSquareSource = async (element: HTMLElement) => await getElementSource(element, SWEEP_UNIT);

/** On hover or keyboard focus, the text slides over and a square builds up in pixels before it. */
const ProfileLink = ({ label, text, href, download }: Link) => {
  const [active, setActive] = useState(false);

  return (
    <a
      href={href}
      download={download}
      data-ruido={href === undefined ? undefined : "tap"}
      {...(href?.startsWith("http") === true && { target: "_blank", rel: "noreferrer" })}
      onPointerEnter={() => {
        setActive(href !== undefined);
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
        "relative flex min-h-6 min-w-0 flex-1 items-center px-gutter py-2.5 focus-ring focus-visible:ring-inset md:py-0 lg:max-xl:pr-1",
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
  <div className="flex h-full flex-col gap-1 pt-inset pb-2">
    <h2 className="px-gutter text-eyebrow text-muted-foreground uppercase">Links</h2>
    <ul className="group/list flex flex-1 flex-col">
      {links.map((link) => (
        <li
          key={link.label}
          className="flex flex-1 transition-opacity duration-200 group-has-[a[href]:hover]/list:not-hover:opacity-30"
        >
          <ProfileLink {...link} />
        </li>
      ))}
    </ul>
  </div>
);
