import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect } from "react";

import { PostDate } from "@/components/post-date";
import { proseComponents } from "@/components/prose";
import { posts } from "@/posts";

const PostComponent = () => {
  const { title, date, Content } = Route.useLoaderData();

  useEffect(() => {
    document.title = `${title} | Beam`;
  }, [title]);

  return (
    <article className="max-w-[65ch] text-prose">
      <PostDate date={date} />
      <h1 className="mt-1 mb-8 text-display">{title}</h1>
      <Content components={proseComponents} />
    </article>
  );
};

export const Route = createFileRoute("/$slug")({
  loader: async ({ params }) => {
    const post = posts.find(({ slug }) => slug === params.slug);

    if (!post) {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router catches this object.
      throw notFound();
    }

    const { default: Content } = await post.load();

    return { title: post.title, date: post.date, Content };
  },
  component: PostComponent,
});
