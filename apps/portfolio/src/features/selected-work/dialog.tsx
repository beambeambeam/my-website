import { ArrowUpRight01Icon, GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { buttonVariants } from "@my-website/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@my-website/ui/components/dialog";
import { useRef } from "react";

import type { Work } from "@/features/selected-work/data";
import { WorkGallery } from "@/features/selected-work/gallery";
import { StickerSheet } from "@/features/stickers/sticker-sheet";

/** Rotation of each sticker in radians. Repeats for longer lists. */
const TILTS = [-0.14, 0.1, 0.16, -0.08, -0.12];

/** Sharp corners, like the cards, and tall enough for a finger. */
const LINK_CLASSES = "h-10 gap-2 rounded-none px-4 text-body font-medium";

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
        className="h-[calc(100dvh-2rem)] grid-cols-1 grid-rows-[2fr_3fr] gap-0 overflow-hidden rounded-none p-0 text-body sm:h-[calc(100dvh-3rem)] sm:max-w-[calc(100%-3rem)] lg:grid-cols-2 lg:grid-rows-1"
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
            className="flex min-h-full flex-col gap-8 px-4 py-6 sm:p-10"
          >
            {(stickers) => (
              <>
                <DialogTitle className="pr-8 text-display">{work.name}</DialogTitle>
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
                  className="flex max-w-prose flex-col gap-3 text-heading font-normal"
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
                      className={buttonVariants({ variant: "outline", className: LINK_CLASSES })}
                    >
                      <HugeiconsIcon icon={GithubIcon} strokeWidth={2} />
                      GitHub
                    </a>
                    <a
                      href={work.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({ className: LINK_CLASSES })}
                    >
                      Live
                      <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} />
                    </a>
                  </div>
                </div>
              </>
            )}
          </StickerSheet>
        </div>
      </DialogContent>
    </Dialog>
  );
};
