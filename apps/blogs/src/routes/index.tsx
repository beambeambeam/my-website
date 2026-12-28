import { Link, createFileRoute } from "@tanstack/react-router";

import { PostDate } from "@/components/post-date";
import { seo } from "@/lib/seo";
import { posts } from "@/posts";

const BlogComponent = () => (
  <>
    <h1 className="mb-8 text-display">Beam’s Blog</h1>
    {/* The margin cancels the padding of the first row. */}
    <ul className="group/list -mt-2.5">
      {posts.map(({ slug, title, date }) => (
        <li
          key={slug}
          className="transition-opacity duration-200 group-has-[a:hover]/list:not-hover:opacity-30"
        >
          <Link to="/$slug" params={{ slug }} className="flex gap-6 py-2.5 focus-ring">
            <PostDate date={date} className="w-24 shrink-0" />
            <span className="font-medium">{title}</span>
          </Link>
        </li>
      ))}
    </ul>
  </>
);

export const Route = createFileRoute("/")({
  head: () =>
    seo({
      title: "Blog",
      description: "Interactive notes on design and engineering by Beam.",
      path: "/",
    }),
  component: BlogComponent,
});
