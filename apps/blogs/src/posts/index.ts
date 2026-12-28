import { lazyRouteComponent } from "@tanstack/react-router";

/** Newest first. Each `Content` loads only when a reader opens the post. */
export const posts = [
  {
    /** The path of the post: `blogs.thisisbeam.fyi/{slug}`. */
    slug: "interactive-blogs",
    title: "How I make interactive blogs",
    /** Shows in search results and link previews. */
    description:
      "I kept seeing cool interactive blogs, so I made one. How it works, and three machine learning demos to play with.",
    /** ISO date, such as `2026-12-28`. */
    date: "2026-12-28",
    /** ISO date of the last change that a reader would notice. */
    edited: "2026-12-28",
    Content: lazyRouteComponent(async () => await import("./interactive-blogs/post.mdx")),
  },
];

export const getPost = (slug: string) => posts.find((post) => post.slug === slug);
