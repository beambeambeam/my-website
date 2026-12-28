import { cn } from "@my-website/ui/lib/utils";

/** An ISO date has no time zone, so UTC keeps the day the same for every reader. */
const formatters = {
  day: new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }),
  month: new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }),
};

interface PostDateProps {
  /** ISO date, such as `2026-12-28`, or only its month, such as `2026-12`. */
  date: string;
  precision?: keyof typeof formatters;
  className?: string;
}

export const PostDate = ({ date, precision = "day", className }: PostDateProps) => (
  <time dateTime={date} className={cn("text-body text-muted-foreground tabular-nums", className)}>
    {formatters[precision].format(new Date(date))}
  </time>
);
