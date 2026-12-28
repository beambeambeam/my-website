import mdx from "@mdx-js/rollup";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  server: {
    port: 3002,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    // MDX must compile to JavaScript before the React plugin sees it.
    { enforce: "pre", ...mdx() },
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
