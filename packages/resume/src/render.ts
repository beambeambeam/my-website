import { fileURLToPath } from "node:url";

import { NodeCompiler } from "@myriaddreamin/typst-ts-node-compiler";

const directory = fileURLToPath(new URL(".", import.meta.url));

/** Renders `resume.typ` with the data in `resume.json` to a PDF. */
export const renderResume = (): Buffer => {
  const compiler = NodeCompiler.create({
    workspace: directory,
    fontArgs: [{ fontPaths: [`${directory}fonts`] }],
  });

  return compiler.pdf({ mainFilePath: `${directory}resume.typ` });
};
