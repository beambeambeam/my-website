import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "portfolio",
    compatibilityDate: "2025-09-02",
    assets: { notFoundHandling: "single-page-application" },
    domains: ["thisisbeam.fyi", "www.thisisbeam.fyi"],
  },
});
