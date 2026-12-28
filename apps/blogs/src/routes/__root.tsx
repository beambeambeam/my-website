import { Outlet, createRootRoute } from "@tanstack/react-router";

import { Header } from "@/components/header";

import "@/index.css";

const RootComponent = () => (
  // The same page frame as the portfolio: side lines that run the full height.
  <div className="mx-auto min-h-dvh w-full max-w-340 border-x">
    <Header />
    <main className="grid grid-cols-4 px-gutter pt-16 pb-rest lg:grid-cols-8">
      <div className="col-span-full md:col-span-3 md:col-start-2 lg:col-span-6 lg:col-start-3">
        <Outlet />
      </div>
    </main>
  </div>
);

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => <h1 className="text-body text-muted-foreground">Page not found.</h1>,
});
