import { cn } from "@my-website/ui/lib/utils";

interface ProfileBarProps {
  name: string;
  title: string;
  className?: string;
}

export const ProfileBar = ({ name, title, className }: ProfileBarProps) => (
  <div className={cn("py-2 pr-4 pl-10 sm:pr-6", className)}>
    <p className="font-medium">{name}</p>
    <p className="text-caption text-muted-foreground">{title}</p>
  </div>
);
