import PortfolioIndex from "@/components/portfolio/PortfolioIndex";
import ReelsSection from "@/components/ReelsSection";
import { getContent } from "@/lib/content";
import { PORTFOLIO } from "@/lib/portfolio";

/**
 * /portfolio: every project page, as cards.
 *
 * Static markup. This page used to fetch /api/portfolio in a useEffect, so the
 * exported HTML held "Loading portfolio..." and no projects at all: nothing for
 * a crawler, and a blank grid without JavaScript. The cards now render at
 * build time from the "portfolio" content (lib/portfolio.ts, or the PHP API's
 * copy when it passes the gates), and follow admin edits once on screen.
 * Metadata lives in layout.tsx.
 */
export default function PortfolioPage() {
  const portfolio = getContent("portfolio");
  const builtSlugs = [...new Set([...portfolio.data.map((p) => p.slug), ...PORTFOLIO.map((p) => p.slug)])];

  return (
    <PortfolioIndex
      initial={portfolio}
      page={getContent("portfolio-page")}
      builtSlugs={builtSlugs}
      reels={<ReelsSection />}
    />
  );
}
