import mdx from "@mdx-js/rollup";
import rehypeShiki from "@shikijs/rehype";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import rehypeSlug from "rehype-slug";
import { defineConfig } from "vite-plus";

export default defineConfig({
  server: {
    port: 3002,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    // Shiki colors the code at build time, so it adds no JavaScript to the page.
    // MDX must compile to JavaScript before the React plugin sees it.
    {
      enforce: "pre",
      ...mdx({
        rehypePlugins: [
          rehypeSlug,
          [rehypeShiki, { themes: { light: "github-light", dark: "vesper" }, defaultColor: false }],
        ],
      }),
    },
    tailwindcss(),
    tanstackStart({
      // The build follows the links from `/`, so it finds every post in the list.
      prerender: {
        enabled: true,
        // Cloudflare serves `slug.html` at `/slug`, without a redirect to `/slug/`.
        autoSubfolderIndex: false,
      },
      // Cloudflare sends `404.html` for every unknown path.
      pages: [{ path: "/404", sitemap: { exclude: true } }],
      sitemap: { host: "https://blogs.thisisbeam.fyi" },
    }),
    react({ include: /\.(?:mdx|tsx?)$/u }),
  ],
});
