import { Toaster } from "@my-website/ui/components/sonner";
import { ThemeToggle } from "@my-website/ui/components/theme-toggle";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { NotFound } from "@/components/not-found";
import { ThemeProvider } from "@/components/theme-provider";

import "@/index.css";

const TanStackRouterDevtools = import.meta.env.DEV
  ? lazy(async () => {
      const { TanStackRouterDevtools: Devtools } = await import("@tanstack/react-router-devtools");

      return { default: Devtools };
    })
  : () => null;

const RootComponent = () => (
  <>
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange
      storageKey="vite-ui-theme"
    >
      {/* The offset lines the glyph up with the gutter, not its larger hit area. */}
      <ThemeToggle className="fixed top-0 left-[calc(var(--gutter)-0.375rem)] z-20 xl:hidden" />
      <Outlet />
      <Toaster richColors />
    </ThemeProvider>
    <Suspense>
      <TanStackRouterDevtools position="bottom-left" />
    </Suspense>
  </>
);

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFound,
});
