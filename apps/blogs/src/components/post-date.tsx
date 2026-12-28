import { cn } from "@my-website/ui/lib/utils";

/** An ISO date has no time zone, so UTC keeps the day the same for every reader. */
const formatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

interface PostDateProps {
  date: string;
  className?: string;
}

export const PostDate = ({ date, className }: PostDateProps) => (
  <time dateTime={date} className={cn("text-body text-muted-foreground tabular-nums", className)}>
    {formatter.format(new Date(date))}
  </time>
);
