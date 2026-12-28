import { createRouter } from "@tanstack/react-router";

import { getPost } from "@/posts";

import { routeTree } from "./routeTree.gen";

export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent",
    scrollRestoration: true,
    // Runs in the browser before React takes over the static HTML. Without the text of the post,
    // React would drop the article, build it again, and lose the scroll position.
    hydrate: async () => {
      await getPost(window.location.pathname.slice(1))?.Content.preload?.();
    },
  });
