import { experiences } from "@/features/experience/data";

export const ExperienceCard = () => (
  <div>
    <h2 className="flex h-12 items-center border-b px-4 text-heading sm:px-6">Experience</h2>
    <ul>
      {experiences.map(({ company, period, role }) => (
        <li
          key={company}
          className="flex flex-col gap-1 border-b px-8 py-3 last:border-b-0 sm:px-10"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-medium">{company}</h3>
            <p className="whitespace-nowrap text-muted-foreground tabular-nums">{period}</p>
          </div>
          <p className="text-muted-foreground">{role}</p>
        </li>
      ))}
    </ul>
  </div>
);
