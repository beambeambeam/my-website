import { skills } from "@my-website/resume/resume.json";
import { expect, test } from "vite-plus/test";

import { toolCategories } from "@/features/lib-tools/data";

test("every home skill in the resume data has a category and a logo", () => {
  const shown = toolCategories.flatMap(({ tools }) => tools.map(({ name }) => name));
  const expected = skills.filter(({ home }) => home !== undefined).map(({ name }) => name);

  expect(shown.toSorted()).toEqual(expected.toSorted());
});
