import type { Metadata } from "next";

import CaseStudyViewer from "@/components/portfolio/CaseStudyViewer";
import { getContent } from "@/lib/content";
import { PORTFOLIO } from "@/lib/portfolio";
import { pageMetadata } from "@/lib/seo";

/**
 * /portfolio/view#<slug>: projects added in the admin panel after the last
 * build. The slug lives in the hash, so one static file serves all of them;
 * the next build gives each its own /portfolio/<slug> page. Kept out of
 * search results: the built pages are the canonical ones.
 */
export const metadata: Metadata = pageMetadata({
  path: "/portfolio/view",
  title: "Project",
  description:
    "A project from the OKHub Technology portfolio, systems built in Ibadan, Nigeria, shown from the latest published list.",
  ogSlug: "portfolio",
  ogAlt: "OKHub portfolio",
  noindex: true,
});

export default function CaseStudyViewPage() {
  const portfolio = getContent("portfolio");

  return (
    <CaseStudyViewer
      initial={portfolio}
      page={getContent("portfolio-page")}
      builtSlugs={[...new Set([...portfolio.data.map((p) => p.slug), ...PORTFOLIO.map((p) => p.slug)])]}
    />
  );
}
