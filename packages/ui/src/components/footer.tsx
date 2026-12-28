import { useHydrated } from "@my-website/ui/hooks/use-hydrated";

/** Static HTML can outlive the year of its build, so only the browser shows the year. */
const year = new Date().getFullYear();

interface FooterProps {
  name: string;
  className?: string;
}

export const Footer = ({ name, className }: FooterProps) => {
  const hydrated = useHydrated();

  return (
    <footer className={className}>
      <p className="px-gutter py-6 text-caption text-muted-foreground">
        © {name} {hydrated && year}
      </p>
    </footer>
  );
};
