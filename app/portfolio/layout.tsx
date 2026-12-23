import type { Metadata } from "next";

import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

/**
 * Metadata for /portfolio. It lives here because the page used to be a client
 * component (it fetched /api/portfolio in a useEffect), and a client component
 * cannot export `metadata`: Next drops it silently, which is how this route
 * once inherited the root layout's title, description and share image. The
 * words come from the "portfolio-page" content and take effect at the next
 * build.
 */
export function generateMetadata(): Metadata {
  const { seo } = getContent("portfolio-page").data;
  return pageMetadata({
    path: "/portfolio",
    title: seo.title,
    description: seo.description,
    ogSlug: "portfolio",
    ogAlt: "OKHub portfolio",
  });
}

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
