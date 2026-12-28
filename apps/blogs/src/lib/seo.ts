const SITE_URL = "https://blogs.thisisbeam.fyi";

interface SeoOptions {
  title: string;
  description: string;
  /** Starts with a slash. */
  path: string;
  /** ISO date. Marks the page as an article. */
  published?: string;
  /** ISO date of the last edit. */
  edited?: string;
}

/** The title, link preview, and canonical URL of one page. */
export const seo = ({ title, description, path, published, edited }: SeoOptions) => {
  const url = `${SITE_URL}${path}`;

  return {
    meta: [
      { title: `${title} | Beam` },
      { name: "description", content: description },
      { property: "og:type", content: published === undefined ? "website" : "article" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      ...(published === undefined
        ? []
        : [{ property: "article:published_time", content: published }]),
      ...(edited === undefined ? [] : [{ property: "article:modified_time", content: edited }]),
    ],
    links: [{ rel: "canonical", href: url }],
  };
};
