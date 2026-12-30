import type { Plugin } from "vite";

import { renderResume } from "./render.ts";

/** Serves the resume at `/resume.pdf` in dev, and adds it to the build. */
export const resumePlugin = (): Plugin => ({
  name: "resume",
  configureServer(server) {
    server.middlewares.use("/resume.pdf", (_request, response) => {
      response.setHeader("Content-Type", "application/pdf");
      response.end(renderResume());
    });
  },
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "resume.pdf",
      source: renderResume(),
    });
  },
});
