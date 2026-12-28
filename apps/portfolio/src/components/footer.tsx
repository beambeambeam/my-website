const year = new Date().getFullYear();

interface FooterProps {
  name: string;
  className?: string;
}

export const Footer = ({ name, className }: FooterProps) => (
  <footer className={className}>
    <p className="px-gutter py-6 text-caption text-muted-foreground">
      © {name} {year}
    </p>
  </footer>
);
