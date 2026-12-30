import { projects } from "@my-website/resume/resume.json";

import type { GradientGlow } from "@/components/pixelated/gradient";

/** Tools with a full-color logo, which a sticker needs. */
const tools = {
  cloudflare: { name: "Cloudflare", stickerSrc: "/statics/tools/color/cloudflare.svg" },
  docker: { name: "Docker", stickerSrc: "/statics/tools/color/docker.svg" },
  hono: { name: "Hono", stickerSrc: "/statics/tools/color/hono.svg" },
  nestjs: { name: "NestJS", stickerSrc: "/statics/tools/color/nestjs.svg" },
  postgresql: { name: "PostgreSQL", stickerSrc: "/statics/tools/color/postgresql.svg" },
  react: { name: "React", stickerSrc: "/statics/tools/color/react.svg" },
  tailwind: { name: "Tailwind CSS", stickerSrc: "/statics/tools/color/tailwindcss.svg" },
  typescript: { name: "TypeScript", stickerSrc: "/statics/tools/color/typescript.svg" },
  zod: { name: "Zod", stickerSrc: "/statics/tools/color/zod.svg" },
};

export interface Work {
  name: string;
  /** One line, shown beside the deck. */
  description: string;
  /** Short paragraphs, shown in the dialog. */
  details: string[];
  tools: { name: string; stickerSrc: string }[];
  githubUrl: string;
  liveUrl: string;
  /** Cover image, 16:10. */
  coverSrc: string;
  /** Classes that place the cover over its backdrop. It may run off the edges of the card. */
  coverClassName: string;
  /** Pixelated gradient behind the cover in the deck. */
  backdrop: { base: string; glows: GradientGlow[] };
  /** More images for the dialog, 16:10. At least three, so the column has no gaps at its ends. */
  imageSrcs: string[];
}

/** At least three, because the deck shows each one twice and needs six cards to have no gaps. */
export const works: Work[] = [
  {
    name: projects.bangmodHackathon2026.shortName,
    description: "Led a very big team, with more traffic than last year.",
    details: [
      "I led a very big team to build the website, staff app, API, and Discord bot. We moved a lot of our workflow from paper to online.",
      "It got more traffic than last year.",
    ],
    tools: [tools.typescript, tools.react, tools.tailwind, tools.postgresql, tools.docker],
    githubUrl: projects.bangmodHackathon2026.githubUrl,
    liveUrl: projects.bangmodHackathon2026.liveUrl,
    coverSrc: "/statics/works/bmhk-2026-web-1.webp",
    coverClassName: "top-[16%] left-[14%] w-full",
    backdrop: {
      base: "#de5a34",
      glows: [
        { color: "#ffd07a", x: 0, y: 0, radius: 0.62 },
        { color: "#b52f2c", x: 1, y: 0, radius: 0.55 },
        { color: "#f59a4a", x: 0, y: 1, radius: 0.5 },
      ],
    },
    imageSrcs: [
      "/statics/works/bmhk-2026-web-2.webp",
      "/statics/works/bmhk-2026-staff-1.webp",
      "/statics/works/bmhk-2026-staff-2.webp",
    ],
  },
  {
    name: "Tarang Rian",
    description: "A class schedule maker with no paywall, made with friends.",
    details: [
      "Tarang Rian means class schedule in Thai.",
      "I had no good place to put my classes. Every app had a paywall or did not look good, so my friends and I made our own.",
    ],
    tools: [tools.typescript, tools.react, tools.tailwind, tools.zod, tools.cloudflare],
    githubUrl: "https://github.com/work-wide-web-kmutt/tarang-rian",
    liveUrl: "https://tarang-rian.dekcpe.link",
    coverSrc: "/statics/works/tarang-rian-web-1.webp",
    coverClassName: "bottom-[15%] left-[11%] w-full",
    backdrop: {
      base: "#5b8def",
      glows: [
        { color: "#3546b8", x: 0, y: 0, radius: 0.55 },
        { color: "#e2f3ff", x: 0, y: 1, radius: 0.62 },
        { color: "#8fd0f5", x: 1, y: 1, radius: 0.5 },
      ],
    },
    imageSrcs: [
      "/statics/works/tarang-rian-web-2.webp",
      "/statics/works/tarang-rian-web-3.webp",
      "/statics/works/tarang-rian-web-4.webp",
    ],
  },
  {
    name: projects.bangmodHackathon2025.shortName,
    description: "Led a team of 6. 300+ teams and 1,200+ participants.",
    details: [
      "I led a team of 6 as lead web developer.",
      "The site took in more than 300 teams and 1,200 participants.",
    ],
    tools: [
      tools.typescript,
      tools.react,
      tools.hono,
      tools.postgresql,
      tools.cloudflare,
      tools.docker,
    ],
    githubUrl: projects.bangmodHackathon2025.githubUrl,
    liveUrl: projects.bangmodHackathon2025.liveUrl,
    coverSrc: "/statics/works/bmhk-2025-web-1.webp",
    coverClassName: "top-[20%] right-[12%] w-full",
    backdrop: {
      base: "#9a5cb4",
      glows: [
        { color: "#ffbd8a", x: 1, y: 0, radius: 0.62 },
        { color: "#43368f", x: 0, y: 0, radius: 0.55 },
        { color: "#ea7d9f", x: 1, y: 1, radius: 0.5 },
      ],
    },
    imageSrcs: [
      "/statics/works/bmhk-2025-web-2.webp",
      "/statics/works/bmhk-2025-staff-1.webp",
      "/statics/works/bmhk-2025-staff-2.webp",
    ],
  },
  {
    name: projects.comcamp36.shortName,
    description: "Led a team of 10. 2,000+ users in one month.",
    details: [
      "I led a team of 10 to design and build the registration site and staff app.",
      "More than 2,000 users registered within one month.",
    ],
    tools: [
      tools.typescript,
      tools.react,
      tools.nestjs,
      tools.postgresql,
      tools.cloudflare,
      tools.docker,
    ],
    githubUrl: projects.comcamp36.githubUrl,
    liveUrl: projects.comcamp36.liveUrl,
    coverSrc: "/statics/works/comcamp36-web-1.webp",
    coverClassName: "top-[22%] left-[10%] w-4/5",
    backdrop: {
      base: "#2f8f8c",
      glows: [
        { color: "#ffd95e", x: 0, y: 0, radius: 0.62 },
        { color: "#0f5459", x: 1, y: 0, radius: 0.55 },
        { color: "#9fd17c", x: 0, y: 1, radius: 0.5 },
      ],
    },
    imageSrcs: [
      "/statics/works/comcamp36-web-2.webp",
      "/statics/works/comcamp36-staff-1.webp",
      "/statics/works/comcamp36-staff-2.webp",
    ],
  },
];
