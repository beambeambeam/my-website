import geistUrl from "@my-website/ui/fonts/Geist-Variable.woff2?url";
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { Header } from "@/components/header";
import { NotFound } from "@/components/not-found";

import "@/index.css";

const RootDocument = ({ children }: { children: ReactNode }) => (
  // The theme script sets the class before React starts, so the two can differ.
  <html lang="en" className="dark" suppressHydrationWarning>
    <head>
      <HeadContent />
    </head>
    <body>
      <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange>
        {/* The same page frame as the portfolio: side lines that run the full height. */}
        <div className="mx-auto min-h-dvh w-full max-w-340 border-x">
          <Header />
          <main className="relative grid grid-cols-4 px-gutter pt-16 pb-rest lg:grid-cols-8">
            <div className="col-span-full md:col-span-3 md:col-start-2 lg:col-span-6 lg:col-start-3">
              {children}
            </div>
          </main>
        </div>
      </ThemeProvider>
      <Scripts />
    </body>
  </html>
);

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#141414" },
      { property: "og:site_name", content: "Beam Blog" },
      { property: "og:image", content: "https://thisisbeam.fyi/statics/seo/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preload", as: "font", type: "font/woff2", href: geistUrl, crossOrigin: "anonymous" },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "https://thisisbeam.fyi/statics/seo/favicon.svg",
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});
