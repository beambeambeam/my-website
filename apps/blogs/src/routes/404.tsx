import { NotFound } from "@my-website/ui/components/not-found";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/404")({
  head: () => ({
    meta: [{ title: "Page not found | Beam" }, { name: "robots", content: "noindex" }],
  }),
  component: NotFound,
});
