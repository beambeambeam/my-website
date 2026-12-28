import { cn } from "@my-website/ui/lib/utils";

interface ProfileBarProps {
  name: string;
  title: string;
  className?: string;
}

/** The left padding leaves room for the theme toggle. */
export const ProfileBar = ({ name, title, className }: ProfileBarProps) => (
  <div className={cn("py-2 pr-gutter pl-[calc(var(--gutter)+2rem)]", className)}>
    <p className="font-medium">{name}</p>
    <p className="text-caption text-muted-foreground">{title}</p>
  </div>
);
