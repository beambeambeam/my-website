import { Avatar, AvatarFallback, AvatarImage } from "@my-website/ui/components/avatar";
import { cn } from "@my-website/ui/lib/utils";

interface ProfileAvatarProps {
  src: string;
  alt: string;
  fallback: string;
  className?: string;
}

/** A square image as wide as its parent. It grows to cover a taller parent. */
export const ProfileAvatar = ({ src, alt, fallback, className }: ProfileAvatarProps) => (
  <Avatar
    className={cn(
      "aspect-square size-full rounded-none after:rounded-none after:border-0",
      className,
    )}
  >
    <AvatarImage src={src} alt={alt} width={400} height={400} className="rounded-none" />
    <AvatarFallback className="rounded-none text-display">{fallback}</AvatarFallback>
  </Avatar>
);
