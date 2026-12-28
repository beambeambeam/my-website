/** Tools with a full-color logo, which a sticker needs. */
const tools = {
  angular: { name: "Angular", stickerSrc: "/statics/tools/color/angular.svg" },
  cloudflare: { name: "Cloudflare", stickerSrc: "/statics/tools/color/cloudflare.svg" },
  csharp: { name: "C#", stickerSrc: "/statics/tools/color/csharp.svg" },
  docker: { name: "Docker", stickerSrc: "/statics/tools/color/docker.svg" },
  dotnet: { name: ".NET", stickerSrc: "/statics/tools/color/dotnet.svg" },
  figma: { name: "Figma", stickerSrc: "/statics/tools/color/figma.svg" },
  hono: { name: "Hono", stickerSrc: "/statics/tools/color/hono.svg" },
  kotlin: { name: "Kotlin", stickerSrc: "/statics/tools/color/kotlin.svg" },
  nestjs: { name: "NestJS", stickerSrc: "/statics/tools/color/nestjs.svg" },
  playwright: { name: "Playwright", stickerSrc: "/statics/tools/color/playwright.svg" },
  postgresql: { name: "PostgreSQL", stickerSrc: "/statics/tools/color/postgresql.svg" },
  python: { name: "Python", stickerSrc: "/statics/tools/color/python.svg" },
  react: { name: "React", stickerSrc: "/statics/tools/color/react.svg" },
  swift: { name: "Swift", stickerSrc: "/statics/tools/color/swift.svg" },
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
  /** Cover image, 16:10. */
  coverSrc: string;
  /** More images for the dialog, 16:10. At least three, so the column has no gaps at its ends. */
  imageSrcs: string[];
}

/** Placeholders. With fewer than six works, the deck shows gaps at its ends. */
export const works: Work[] = [
  {
    name: "Project One",
    description: "Placeholder description for project one.",
    details: [
      "Placeholder for the full story of project one. Say what it is, who uses it, and which problem it solves.",
      "Then say what you did. Name the hard part, the choice you made, and why it was the right one.",
      "End with the result, such as a number, a launch, or what you learned.",
    ],
    tools: [tools.typescript, tools.react, tools.tailwind, tools.cloudflare],
    coverSrc: "/statics/placeholder/work-1.png",
    imageSrcs: [
      "/statics/placeholder/work-1-2.png",
      "/statics/placeholder/work-1-3.png",
      "/statics/placeholder/work-1-4.png",
    ],
  },
  {
    name: "Project Two",
    description: "Placeholder description for project two.",
    details: [
      "Placeholder for the full story of project two. Say what it is, who uses it, and which problem it solves.",
      "Then say what you did. Name the hard part, the choice you made, and why it was the right one.",
      "End with the result, such as a number, a launch, or what you learned.",
    ],
    tools: [tools.typescript, tools.nestjs, tools.postgresql, tools.docker],
    coverSrc: "/statics/placeholder/work-2.png",
    imageSrcs: [
      "/statics/placeholder/work-2-2.png",
      "/statics/placeholder/work-2-3.png",
      "/statics/placeholder/work-2-4.png",
    ],
  },
  {
    name: "Project Three",
    description: "Placeholder description for project three.",
    details: [
      "Placeholder for the full story of project three. Say what it is, who uses it, and which problem it solves.",
      "Then say what you did. Name the hard part, the choice you made, and why it was the right one.",
      "End with the result, such as a number, a launch, or what you learned.",
    ],
    tools: [tools.python, tools.docker, tools.postgresql],
    coverSrc: "/statics/placeholder/work-3.png",
    imageSrcs: [
      "/statics/placeholder/work-3-2.png",
      "/statics/placeholder/work-3-3.png",
      "/statics/placeholder/work-3-4.png",
    ],
  },
  {
    name: "Project Four",
    description: "Placeholder description for project four.",
    details: [
      "Placeholder for the full story of project four. Say what it is, who uses it, and which problem it solves.",
      "Then say what you did. Name the hard part, the choice you made, and why it was the right one.",
      "End with the result, such as a number, a launch, or what you learned.",
    ],
    tools: [tools.kotlin, tools.swift, tools.figma],
    coverSrc: "/statics/placeholder/work-4.png",
    imageSrcs: [
      "/statics/placeholder/work-4-2.png",
      "/statics/placeholder/work-4-3.png",
      "/statics/placeholder/work-4-4.png",
    ],
  },
  {
    name: "Project Five",
    description: "Placeholder description for project five.",
    details: [
      "Placeholder for the full story of project five. Say what it is, who uses it, and which problem it solves.",
      "Then say what you did. Name the hard part, the choice you made, and why it was the right one.",
      "End with the result, such as a number, a launch, or what you learned.",
    ],
    tools: [tools.typescript, tools.react, tools.hono, tools.zod, tools.playwright],
    coverSrc: "/statics/placeholder/work-5.png",
    imageSrcs: [
      "/statics/placeholder/work-5-2.png",
      "/statics/placeholder/work-5-3.png",
      "/statics/placeholder/work-5-4.png",
    ],
  },
  {
    name: "Project Six",
    description: "Placeholder description for project six.",
    details: [
      "Placeholder for the full story of project six. Say what it is, who uses it, and which problem it solves.",
      "Then say what you did. Name the hard part, the choice you made, and why it was the right one.",
      "End with the result, such as a number, a launch, or what you learned.",
    ],
    tools: [tools.csharp, tools.dotnet, tools.angular, tools.docker],
    coverSrc: "/statics/placeholder/work-6.png",
    imageSrcs: [
      "/statics/placeholder/work-6-2.png",
      "/statics/placeholder/work-6-3.png",
      "/statics/placeholder/work-6-4.png",
    ],
  },
];
