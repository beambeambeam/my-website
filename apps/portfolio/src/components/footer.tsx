const year = new Date().getFullYear();

interface FooterProps {
  name: string;
  className?: string;
}

export const Footer = ({ name, className }: FooterProps) => (
  <footer className={className}>
    <p className="px-4 py-6 text-caption text-muted-foreground sm:px-6">
      © {name} {year}
    </p>
  </footer>
);
