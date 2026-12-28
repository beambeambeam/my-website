import type { MDXContent } from "mdx/types";

interface Post {
  /** The path of the post: `blogs.thisisbeam.fyi/{slug}`. */
  slug: string;
  title: string;
  /** ISO date, such as `2026-12-28`. */
  date: string;
  /** Loads the text and its demos only when a reader opens the post. */
  load: () => Promise<{ default: MDXContent }>;
}

/** Newest first. */
export const posts: Post[] = [
  {
    slug: "springs",
    title: "Why springs feel good",
    date: "2026-12-28",
    load: async () => await import("./springs/post.mdx"),
  },
];
