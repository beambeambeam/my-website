# Commits and branches

- Write each commit subject as `type: description`. Use no scope, body, or footer.
- Write a breaking change as `type!: description`.
- Name each branch `<type>/<short-kebab-name>`.

# Verification

- Run `bun run check` before you hand work back. It runs format, lint, and type checks, and it builds the app.
- Run `bun run test` when you change behavior.

# Site

- `apps/portfolio` is a client-only Vite SPA. All its SEO tags are in `apps/portfolio/index.html`. Do not add `head()` metadata to its routes.
- `apps/blogs` is a TanStack Start app at `https://blogs.thisisbeam.fyi`. The build prerenders each page to static HTML, and no server runs. Set the metadata of a page with `seo` in the `head()` of its route.
- The site URL `https://thisisbeam.fyi` is written in `apps/portfolio/index.html`, `apps/portfolio/public/robots.txt`, and `apps/portfolio/public/sitemap.xml`. Change all three together.

# Blog posts

- Write a post in `apps/blogs/src/posts/<slug>/post.mdx`. Keep its demos in the same folder. Add the post at the top of `apps/blogs/src/posts/index.ts`. When you change the text or a demo of a post, set its `edited` date. The build finds a post through its link in the list.
- `apps/blogs/src/components/prose.tsx` styles the Markdown, so do not put classes in a post.
- To connect text to a demo, wrap both in `<Scene>`. `<Trigger to="name">` plays a cue, and the demo reads it with `useScene`. `<Scrub name="value">` is a number that the reader drags. Set its first value with `initial` on the `Scene`.

# Resume

- `packages/resume/src/resume.json` holds the content of the resume. The home page reads its jobs, skills, profile links, and project names and URLs from the same file. The casual text and images of a project are in `apps/portfolio/src/features/selected-work/data.ts`.
- A skill shows in the resume group named in `resume` and in the home page category named in `home`. A skill with `home` also needs a logo in `apps/portfolio/src/features/lib-tools/data.ts`.
- `packages/resume/src/resume.typ` is the layout, in Typst. The build of `apps/portfolio` renders it to `/resume.pdf`, which must fit on one page, and to `/cv.pdf`, which has all projects. A project with `cvOnly` shows only in the CV.
- This repository and the site are public, so never add a phone number.

# Text

- `packages/ui/src/styles/globals.css` defines the text roles: `text-display`, `text-title`, `text-heading`, `text-lead`, `text-prose`, `text-body`, `text-label`, `text-eyebrow`, and `text-caption`. In the apps, use a role for all text. Do not use `text-sm`, `text-[13px]`, `leading-*`, or `tracking-*`.
- `text-body` is the default, so do not repeat it. For emphasis in body text, add `font-medium`.
- When you add a role, also register it in `packages/ui/src/lib/utils.ts`. Without this, `cn` drops the class.

# Spacing, lines, and corners

- `globals.css` defines three spacing roles: `gutter` is the space beside a side line, `inset` is the space beside a top or bottom line, and `rest` is the 192px of empty space that ends the last block of a page. In the apps, use `px-gutter` and `pt-inset` for content in a block. Do not write `px-4 sm:px-6`. Keep `pb-rest` on the last block, because the snow lands there.
- Inside a block, use a gap of 4px between an eyebrow and its text, 12px between objects, and 24px or 32px between groups.
- Lines are 1px in `border`. Line up a line inside a block with a line of the page grid where the content fits.
- `--radius` is 0, so all corners are sharp. Use `rounded-none` only to undo a `rounded-full` or a fixed radius in a shared component.
- Use `focus-ring` for keyboard focus. Add `focus-visible:ring-inset` when the element touches the edge of a block.
- Only an element that does something may react to a click or show a pointer. Make its hit area at least 24px on each side, and 40px for main actions.
- When you add a spacing role, also register it in `packages/ui/src/lib/utils.ts`.

# UI package

- `packages/ui/src/components/` holds shadcn components in the `base-mira` style. Add a component with `bunx shadcn add <name>` from `packages/ui`. Then run `bun run format`.
- Wrap `buttonVariants()` in `cn` when you add classes. Alone, it keeps both classes of a conflict, such as `border-transparent` and `border-border`.
- Do not hand-edit the generated component style. `vite.config.ts` relaxes four lint rules for this folder.
- Use Hugeicons for action icons: `@hugeicons/react` and `@hugeicons/core-free-icons`. In the apps, set `strokeWidth={1.5}` and `size-4`.
- Use pixel art only for scenery, such as the sky, snow, and stickers, and for the theme toggle.

# Deploy

- A push to `main` deploys the site through GitHub Actions. CI builds once and uploads the `dist` artifact of each app. The deploy job publishes them with `cf` to the Workers `portfolio` and `blogs`. Each app sets its Worker in `cloudflare.config.ts`.
- When a change touches only docs or editor settings, CI runs only the format check and does not deploy. The path list is in the `changes` job in `.github/workflows/ci.yml`.
- Markdown under `apps/` counts as code, because Vite publishes the `public` folder.
- Do not run `bun run deploy` unless the owner asks. It publishes to the live site.
