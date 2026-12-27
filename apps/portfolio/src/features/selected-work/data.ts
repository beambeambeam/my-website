export interface Work {
  name: string;
  description: string;
  /** Cover image, 16:10. */
  coverSrc: string;
}

/** Placeholders. With fewer than six works, the deck shows gaps at its ends. */
export const works: Work[] = [
  {
    name: "Project One",
    description: "Placeholder description for project one.",
    coverSrc: "/statics/placeholder/work-1.png",
  },
  {
    name: "Project Two",
    description: "Placeholder description for project two.",
    coverSrc: "/statics/placeholder/work-2.png",
  },
  {
    name: "Project Three",
    description: "Placeholder description for project three.",
    coverSrc: "/statics/placeholder/work-3.png",
  },
  {
    name: "Project Four",
    description: "Placeholder description for project four.",
    coverSrc: "/statics/placeholder/work-4.png",
  },
  {
    name: "Project Five",
    description: "Placeholder description for project five.",
    coverSrc: "/statics/placeholder/work-5.png",
  },
  {
    name: "Project Six",
    description: "Placeholder description for project six.",
    coverSrc: "/statics/placeholder/work-6.png",
  },
];
