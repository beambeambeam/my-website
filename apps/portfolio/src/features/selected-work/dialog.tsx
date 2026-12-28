import { ArrowUpRight01Icon, Cancel01Icon, GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { buttonVariants } from "@my-website/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@my-website/ui/components/dialog";
import { cn } from "@my-website/ui/lib/utils";
import { useRef } from "react";

import type { Work } from "@/features/selected-work/data";
import { WorkGallery } from "@/features/selected-work/gallery";
import { StickerSheet } from "@/features/stickers/sticker-sheet";

/** Rotation of each sticker in radians. Repeats for longer lists. */
const TILTS = [-0.14, 0.1, 0.16, -0.08, -0.12];

/** Tall enough for a finger, with the same focus ring as the rest of the site. */
const LINK_CLASSES = "h-10 gap-2 px-4 text-body font-medium focus-visible:ring-ring";

/** The offset lines the cross up with the gutter, not its larger hit area. */
const CLOSE_CLASSES =
  "absolute top-[calc(var(--gutter)-0.75rem)] right-[calc(var(--gutter)-0.75rem)] size-10 focus-visible:ring-ring";

interface WorkDialogProps {
  work: Work;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** One work up close: its images on the left, and its story on the right under loose stickers. */
export const WorkDialog = ({ work, open, onOpenChange }: WorkDialogProps) => {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        initialFocus={contentRef}
        showCloseButton={false}
        className="h-[calc(100dvh-2*var(--gutter))] max-w-[calc(100%-2*var(--gutter))] grid-cols-1 grid-rows-[2fr_3fr] gap-0 overflow-hidden p-0 text-body ring-border sm:max-w-[calc(100%-2*var(--gutter))] lg:grid-cols-2 lg:grid-rows-1"
      >
        <div className="@container-size min-h-0 border-b bg-background lg:border-r lg:border-b-0">
          <WorkGallery key={work.name} work={work} />
        </div>
        <div className="min-h-0 overflow-y-auto">
          <StickerSheet
            key={work.name}
            designs={work.tools.map(({ name, stickerSrc }, index) => ({
              name,
              src: stickerSrc,
              tilt: TILTS[index % TILTS.length],
            }))}
            className="flex min-h-full flex-col gap-8 px-gutter py-6"
          >
            {(stickers) => (
              <>
                <DialogTitle className="pr-10 text-display">{work.name}</DialogTitle>
                <div className="flex flex-col gap-1">
                  <h3 className="text-eyebrow text-muted-foreground uppercase">Tech stack</h3>
                  <p>{work.tools.map(({ name }) => name).join(", ")}</p>
                  {/* Each sticker starts in its own cell, then moves over the whole panel. */}
                  <div className="mt-2 flex flex-wrap gap-3">
                    {work.tools.map(({ name }, index) => (
                      <div key={name} className="size-21">
                        {stickers[index]}
                      </div>
                    ))}
                  </div>
                </div>
                <DialogDescription
                  render={<div />}
                  className="flex max-w-prose flex-col gap-3 text-lead"
                >
                  {work.details.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </DialogDescription>
                <div className="flex flex-col gap-3">
                  <h3 className="text-eyebrow text-muted-foreground uppercase">Check it out</h3>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={work.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-ruido="tap"
                      data-ruido-release=""
                      className={cn(buttonVariants({ variant: "outline" }), LINK_CLASSES)}
                    >
                      <HugeiconsIcon icon={GithubIcon} strokeWidth={1.5} className="size-4" />
                      GitHub
                    </a>
                    <a
                      href={work.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-ruido="tap"
                      data-ruido-release=""
                      className={cn(buttonVariants(), LINK_CLASSES)}
                    >
                      Live
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        strokeWidth={1.5}
                        className="size-4"
                      />
                    </a>
                  </div>
                </div>
              </>
            )}
          </StickerSheet>
        </div>
        <DialogClose
          aria-label="Close"
          className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), CLOSE_CLASSES)}
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.5} />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
};
