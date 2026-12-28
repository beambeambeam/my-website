import { Link, createFileRoute } from "@tanstack/react-router";

import { PostDate } from "@/components/post-date";
import { seo } from "@/lib/seo";
import { posts } from "@/posts";

/** The posts of each month, such as `2026-12`. Both keep the newest first. */
const months = [...Map.groupBy(posts, ({ date }) => date.slice(0, 7))];

const BlogComponent = () => (
  <>
    <h1 className="mb-8 text-display">Beam’s Blog</h1>
    {/* The margin cancels the padding of the first row. */}
    <div className="group/list -mt-2.5 flex max-w-184 flex-col gap-6">
      {months.map(([month, monthPosts]) => (
        <section key={month} className="flex justify-between gap-6">
          <h2 className="shrink-0 py-2.5">
            <PostDate date={month} precision="month" />
          </h2>
          <ul>
            {monthPosts.map(({ slug, title }) => (
              <li
                key={slug}
                className="transition-opacity duration-200 group-has-[a:hover]/list:not-hover:opacity-30"
              >
                <Link
                  to="/$slug"
                  params={{ slug }}
                  className="block py-2.5 text-right font-medium focus-ring"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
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
