import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";

/**
 * Metadata for /portfolio. It lives here because the page used to be a client
 * component (it fetched /api/portfolio in a useEffect), and a client component
 * cannot export `metadata`: Next drops it silently, which is how this route
 * once inherited the root layout's title, description and share image. The
 * page is static markup now; the metadata stays here so it cannot regress.
 */
export const metadata: Metadata = pageMetadata({
  path: "/portfolio",
  title: "Portfolio",
  description:
    "Systems OKHub has shipped: an offline AI assistant, a serving robot, hydroponics automation, agriculture, fraud detection, campus automation and more.",
  ogSlug: "portfolio",
  ogAlt: "OKHub portfolio",
});

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
