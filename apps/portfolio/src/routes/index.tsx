import { Footer } from "@my-website/ui/components/footer";
import { ThemeSky } from "@my-website/ui/components/theme-sky";
import { ThemeToggle } from "@my-website/ui/components/theme-toggle";
import { cn } from "@my-website/ui/lib/utils";
import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";

import { GradualBlur } from "@/components/gradual-blur";
import { Block } from "@/components/grid/block";
import { Grid } from "@/components/grid/grid";
import { PixelatedBlockReveal } from "@/components/pixelated/block-reveal";
import { PixelatedTextReveal } from "@/components/pixelated/text-reveal";
import { ProfileAvatar } from "@/components/profile/avatar";
import { ProfileBar } from "@/components/profile/bar";
import { ProfileLinks } from "@/components/profile/links";
import { ExperienceCard } from "@/features/experience/card";
import { LibsToolsCard } from "@/features/lib-tools/card";
import { LocalTimeCard } from "@/features/local-time/card";
import { SelectedWorkCard } from "@/features/selected-work/card";
import { isSnowSeason } from "@/features/snow/season";
import { SnowBank } from "@/features/snow/snow-bank";
import { Snowfall } from "@/features/snow/snowfall";
import { useInView } from "@/hooks/use-in-view";

const profile = {
  name: "Beam",
  title: "Software & Design Engineer",
  avatarSrc: "/statics/placeholder/avatar.svg",
};

const snowing = isSnowSeason(new Date());

const HomeComponent = () => {
  const greetingRef = useRef<HTMLHeadingElement>(null);
  const greetingInView = useInView(greetingRef);

  return (
    <main>
      {/* The offset lines the glyph up with the gutter, not its larger hit area. */}
      <ThemeToggle className="fixed top-0 left-[calc(var(--gutter)-0.375rem)] z-20 xl:hidden" />
      <ThemeSky />
      {/* The side borders run the full page height, past the grid and the footer. */}
      <div className="mx-auto flex min-h-dvh w-full max-w-340 flex-col border-x pt-8">
        <Grid className="relative">
          <Block>
            <ProfileAvatar
              src={profile.avatarSrc}
              alt={profile.name}
              fallback={profile.name.charAt(0)}
            />
          </Block>
          <Block cols={7} className="flex items-center p-gutter">
            <h1 ref={greetingRef} className="text-display">
              <span className="block">
                <PixelatedTextReveal text="Hi, I’m Beam." />
              </span>
              <span className="block text-muted-foreground">
                <PixelatedTextReveal text="Software & Design Engineer." />
              </span>
            </h1>
          </Block>
          {/* A gutter keeps the grid lines visible beside the dark night sky. */}
          <Block cols={2} className="relative p-px">
            <PixelatedBlockReveal>
              <LocalTimeCard />
            </PixelatedBlockReveal>
            {snowing && <SnowBank rows={6} />}
          </Block>
          <Block cols={2}>
            <PixelatedBlockReveal>
              <ProfileLinks />
            </PixelatedBlockReveal>
          </Block>
          <Block cols={4} rows={3} className="relative">
            <SelectedWorkCard />
            {snowing && <SnowBank rows={6} />}
          </Block>
          <Block cols={4}>
            <PixelatedBlockReveal>
              <ExperienceCard />
            </PixelatedBlockReveal>
          </Block>
          <Block cols={4}>
            <PixelatedBlockReveal>
              <LibsToolsCard />
            </PixelatedBlockReveal>
          </Block>
          {/* Last, so the snow hangs over the blocks. */}
          {snowing && <SnowBank rows={9} />}
        </Grid>
        <div className="relative">
          <Footer name="Beam" />
          {/* Low enough to stay clear of the icons in the last block. */}
          {snowing && <SnowBank rows={4} />}
        </div>
      </div>
      {/* The blur only slides. Opacity on a parent turns its backdrop filter off. */}
      <GradualBlur
        position="top"
        height="6rem"
        tint="color-mix(in oklab, var(--background) 60%, transparent)"
        className={cn(
          "fixed inset-x-0 top-0 z-10 transition-[translate,visibility] ease-out motion-reduce:transition-none xl:hidden",
          greetingInView ? "invisible -translate-y-full duration-150" : "duration-200",
        )}
      />
      <ProfileBar
        {...profile}
        className={cn(
          "fixed inset-x-0 top-0 z-10 transition-[opacity,translate,visibility] ease-out xl:hidden",
          greetingInView
            ? "invisible opacity-0 duration-150 motion-safe:-translate-y-2"
            : "duration-200",
        )}
      />
      {snowing && <Snowfall />}
    </main>
  );
};

export const Route = createFileRoute("/")({
  component: HomeComponent,
});
