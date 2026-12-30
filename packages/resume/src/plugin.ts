import type { Plugin } from "vite";

import { renderResume } from "./render.ts";

const kinds = ["resume", "cv"] as const;

/** Serves `/resume.pdf` and `/cv.pdf` in dev, and adds them to the build. */
export const resumePlugin = (): Plugin => ({
  name: "resume",
  configureServer(server) {
    for (const kind of kinds) {
      server.middlewares.use(`/${kind}.pdf`, (_request, response) => {
        response.setHeader("Content-Type", "application/pdf");
        response.end(renderResume(kind));
      });
    }
  },
  generateBundle() {
    for (const kind of kinds) {
      this.emitFile({ type: "asset", fileName: `${kind}.pdf`, source: renderResume(kind) });
    }
  },
});
