/** Work experience, from the resume in `my-cv-resume/src/experience`. */
export interface Experience {
  company: string;
  start: string;
  /** Without it, the job is current. */
  end?: string;
  role: string;
}

export const experiences: Experience[] = [
  {
    company: "Agoda",
    start: "Jun 2026",
    role: "Software Engineer Intern",
  },
  {
    company: "CPE KMUTT",
    start: "Jan 2026",
    role: "Fullstack Web Developer",
  },
  {
    company: "Wirabyte",
    start: "Jul 2024",
    end: "Jun 2026",
    role: "Frontend Developer",
  },
];
