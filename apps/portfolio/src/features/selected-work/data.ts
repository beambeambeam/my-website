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
  /** Paragraphs of the full story, shown in the dialog. */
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
    name: "Bangmod Hackathon 2026",
    description: "Website, staff app, API, and Discord bot for a national coding contest.",
    details: [
      "Bangmod Hackathon is a C/C++ programming contest for Thai high school and vocational students, run by Computer Engineering at KMUTT.",
      "As lead full-stack developer, I built the website, the staff app, the API, and a Discord bot. Together they cover registration, document review, check-in, round confirmation, and scoring.",
      "Staff actions leave a signed audit log in PostgreSQL with private data removed, and request logs go to Loki and Better Stack.",
    ],
    tools: [tools.typescript, tools.react, tools.tailwind, tools.postgresql, tools.docker],
    githubUrl: "https://github.com/beambeambeam/bmhk-2026",
    liveUrl: "https://2026.bangmodhackathon.com",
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
    description: "Course planner for general electives at KMUTT.",
    details: [
      "Tarang Rian means class schedule in Thai. It helps KMUTT students plan their general electives before registration opens.",
      "Students search courses by day, time, and term, then place classes on a weekly timetable. They can also add their own classes, and import or export the whole plan.",
      "I started the project and wrote most of it, with four other contributors. It is a React app with TanStack Router, in Thai and English, and the code is public on GitHub.",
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
    name: "Bangmod Hackathon 2025",
    description: "Registration site and staff app for 300+ teams.",
    details: [
      "The registration website and staff app for Bangmod Hackathon 2025. I led a team of 6 as lead web developer.",
      "It took in more than 300 teams and 1,200 participants. Staff used it to verify documents, follow registrations, and record awards.",
      "After the contest, it delivered more than 1,000 personalized PDF certificates. It is a monorepo with Next.js, Hono, and PostgreSQL.",
    ],
    tools: [
      tools.typescript,
      tools.react,
      tools.hono,
      tools.postgresql,
      tools.cloudflare,
      tools.docker,
    ],
    githubUrl: "https://github.com/cpe-kmutt-student/bmhk-2025",
    liveUrl: "https://2025.bangmodhackathon.com",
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
    name: "ComCamp 36",
    description: "Registration site and staff app for a camp with 2,000+ sign-ups.",
    details: [
      "ComCamp is a five-day camp where high school students try computer engineering at KMUTT. I led a team of 10 to design and build its registration and staff websites.",
      "More than 2,000 users registered within one month.",
      "The staff website cut document review from a month to a week. The stack is Next.js, NestJS, PostgreSQL, and Supabase.",
    ],
    tools: [
      tools.typescript,
      tools.react,
      tools.nestjs,
      tools.postgresql,
      tools.cloudflare,
      tools.docker,
    ],
    githubUrl: "https://github.com/cpe-kmutt-student/comcamp36",
    liveUrl: "https://36.comcamp.io",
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
