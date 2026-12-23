import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CompanyPageView, { type CompanyPageKey } from "@/components/company/CompanyPageView";
import { getContent } from "@/lib/content";
import { ROBOTICS_GUIDE, fileSize } from "@/lib/media";
import { pageCounts } from "@/lib/page-facts";
import { pageMetadata } from "@/lib/seo";

type PageParams = {
  params: Promise<{
    page: string;
  }>;
};

/**
 * This template serves /about and /contact only. "services" and "portfolio"
 * are in TOP_LEVEL_PAGES but have their own static routes
 * (app/services/page.tsx, app/portfolio/page.tsx), which win the same path.
 * Their old entries here never rendered and carried figures with no source
 * ($420M mobilised, 2.1M people, 26 deployments), so they are gone.
 *
 * The copy is the "pages" content: lib/pages.ts, or the admin's copy from the
 * build snapshot, refreshed again in the browser by CompanyPageView. Counts
 * are filled from the same products and bootcamp content the rest of the
 * site shows.
 */
const PAGE_KEYS: readonly CompanyPageKey[] = ["about", "contact"];

const isPageKey = (key: string): key is CompanyPageKey => (PAGE_KEYS as readonly string[]).includes(key);

export const dynamicParams = false;

export function generateStaticParams() {
  return PAGE_KEYS.map((page) => ({ page }));
}

/**
 * Search titles and descriptions come from each page's "seo" part. The
 * on-page headline is written for a reader already on the page; a search
 * result needs the words people type, and has to fit: under 70 characters
 * of title with the site suffix, 70 to 160 of description.
 * scripts/verify-seo.mjs enforces both lengths on the exported HTML.
 */
export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { page } = await params;
  if (!isPageKey(page)) return {};
  const config = getContent("pages").data[page];
  return pageMetadata({
    path: `/${page}`,
    title: config.seo.title,
    description: config.seo.description,
    ogSlug: page,
    ogAlt: config.title,
  });
}

const MarketingPage = async ({ params }: PageParams) => {
  const { page } = await params;
  if (!isPageKey(page)) notFound();

  const counts = pageCounts({
    products: getContent("products").data,
    bootcamp: getContent("bootcamp-projects").data,
    guideSize: fileSize(ROBOTICS_GUIDE.bytes),
  });

  return <CompanyPageView page={page} initial={getContent("pages")} counts={counts} />;
};

export default MarketingPage;
