import { Footer } from "@my-website/ui/components/footer";
import { Outlet, createFileRoute } from "@tanstack/react-router";

import { Header } from "@/components/header";

/** The same page frame as the portfolio: side lines that run the full height. */
const FrameComponent = () => (
  <div className="mx-auto flex min-h-dvh w-full max-w-340 flex-col border-x">
    <Header />
    <main className="relative flex-1 px-gutter pt-16 pb-rest">
      <div className="mx-auto max-w-184">
        <Outlet />
      </div>
    </main>
    <Footer name="Beam" className="border-t" />
  </div>
);

export const Route = createFileRoute("/_frame")({
  component: FrameComponent,
});
