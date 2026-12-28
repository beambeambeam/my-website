import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";

import { Scene, Trigger } from "@/components/scene";
import { Scrub } from "@/components/scrub";

/** Styles plain Markdown, and gives every post `Scene`, `Trigger`, and `Scrub` without an import. */
export const proseComponents: MDXComponents = {
  Scene,
  Trigger,
  Scrub,
  h2: ({ children, id }: ComponentProps<"h2">) => (
    <h2 id={id} className="mt-12 mb-3 scroll-mt-8 text-title">
      {children}
    </h2>
  ),
  h3: ({ children, id }: ComponentProps<"h3">) => (
    <h3 id={id} className="mt-8 mb-3 scroll-mt-8 text-heading">
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="my-6 text-pretty">{children}</p>,
  a: ({ children, href }: ComponentProps<"a">) => (
    <a
      href={href}
      className="underline underline-offset-4 focus-ring transition-colors duration-150 hover:text-muted-foreground"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="my-6 list-disc space-y-1 pl-6 marker:text-muted-foreground">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-6 list-decimal space-y-1 pl-6 marker:text-muted-foreground">{children}</ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-6 border-l pl-6 text-muted-foreground">{children}</blockquote>
  ),
  pre: ({ children }) => (
    <pre className="font-code my-6 overflow-x-auto border p-4 text-body">{children}</pre>
  ),
  code: ({ children }) => (
    <code className="font-code not-in-[pre]:bg-muted not-in-[pre]:px-1">{children}</code>
  ),
};
