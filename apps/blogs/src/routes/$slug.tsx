import { createFileRoute, notFound } from "@tanstack/react-router";
import { useRef } from "react";

import { ContentsRuler } from "@/components/contents-ruler";
import { PostDate } from "@/components/post-date";
import { proseComponents } from "@/components/prose";
import { seo } from "@/lib/seo";
import { getPost } from "@/posts";

const PostComponent = () => {
  const { slug } = Route.useParams();
  const articleRef = useRef<HTMLElement>(null);
  const post = getPost(slug);

  if (!post) {
    return null;
  }

  const { title, date, edited, Content } = post;

  return (
    <>
      <article ref={articleRef} className="max-w-184 text-prose">
        <div className="flex flex-wrap justify-between gap-x-6 text-body text-muted-foreground">
          <PostDate date={date} />
          <span>
            Last edited <PostDate date={edited} />
          </span>
        </div>
        <h1 className="mt-1 mb-8 text-display">{title}</h1>
        <Content components={proseComponents} />
      </article>
      <ContentsRuler key={slug} articleRef={articleRef} />
    </>
  );
};

export const Route = createFileRoute("/$slug")({
  loader: async ({ params }) => {
    const post = getPost(params.slug);

    if (!post) {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router catches this object.
      throw notFound();
    }

    // With the text loaded, the build writes it into the HTML.
    await post.Content.preload?.();
  },
  head: ({ params }) => {
    const post = getPost(params.slug);

    return post
      ? seo({
          title: post.title,
          description: post.description,
          path: `/${post.slug}`,
          published: post.date,
          edited: post.edited,
        })
      : {};
  },
  component: PostComponent,
});
