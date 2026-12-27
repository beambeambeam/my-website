import { Toaster } from "@my-website/ui/components/sonner";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { NotFound } from "@/components/not-found";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeSky } from "@/components/theme-sky";
import { ThemeToggle } from "@/components/theme-toggle";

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
      <ThemeToggle className="fixed top-0 left-0 z-20 lg:hidden" />
      <ThemeSky className="absolute top-2 right-6 max-lg:hidden" />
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
