import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "blogs",
    compatibilityDate: "2025-09-02",
    assets: { notFoundHandling: "404-page" },
    domains: ["blogs.thisisbeam.fyi"],
  },
});
