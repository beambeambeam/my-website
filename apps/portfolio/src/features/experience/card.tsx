import { jobs } from "@my-website/resume/resume.json";

/** The month and year each fill one column of the parent grid. */
const ExperienceDate = ({ date }: { date: string }) => {
  const [month, year] = date.split(" ");

  return (
    <>
      <span>{month.slice(0, 3)}</span>
      <span>{year}</span>
    </>
  );
};

/** `ArrowRight02Icon` from Hugeicons with a longer tail. Hugeicons has no long arrow. */
const LongArrow = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 36 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-6"
  >
    <path d="M30.5 12H5" />
    <path d="M25 18C25 18 31 13.5811 31 12C31 10.4188 25 6 25 6" />
  </svg>
);

export const ExperienceCard = () => (
  <div className="@container flex flex-col gap-1 pt-inset pb-1">
    <h2 className="px-gutter text-eyebrow text-muted-foreground uppercase">Experience</h2>
    <ul className="group/list">
      {jobs.map(({ shortName, start, end, role }) => (
        <li
          key={shortName}
          className="flex cursor-default flex-col gap-1 px-gutter py-3 transition-opacity duration-200 group-hover/list:not-hover:opacity-30 @md:flex-row @md:items-start @md:gap-4"
        >
          {/* All rows share six columns. A past job leaves the first one empty, and closes it when
              the date sits above the company. */}
          <p className="grid shrink-0 grid-cols-[max-content_2.25rem_3rem_2.25rem_2.25rem_2.5rem] items-center text-lead whitespace-nowrap text-muted-foreground tabular-nums">
            <span className={end === undefined ? "w-12" : "w-0 @md:w-12"}>
              {end === undefined && "Since"}
            </span>
            <ExperienceDate date={start} />
            {end !== undefined && (
              <>
                <LongArrow />
                <span className="sr-only">to</span>
                <ExperienceDate date={end} />
              </>
            )}
          </p>
          <div className="flex min-w-0 flex-1 flex-col @min-[39rem]:flex-row @min-[39rem]:justify-between @min-[39rem]:gap-4">
            <h3 className="text-heading">{shortName}</h3>
            <p className="text-lead text-muted-foreground">{role}</p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);
