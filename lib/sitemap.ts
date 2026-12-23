/**
 * Which source files make up each public route, so the sitemap can say when a
 * page last changed instead of stamping every URL with the build time.
 *
 * A sitemap where every <lastmod> is "now" tells search engines nothing, and
 * Google says it ignores lastmod from sites where it is not consistently
 * accurate. Dating each page by the last commit that touched its own source
 * makes the field honest, and lets a crawler re-fetch only what changed.
 *
 * Import-free and pure so scripts/verify-sitemap.test.mjs can load it
 * directly; app/sitemap.ts asks git for the dates.
 */

/** What every practice page (components/PracticePage.tsx) is made of. */
const PRACTICE_SOURCES = ["lib/practices.ts", "components/PracticePage.tsx", "lib/products.ts"];

/** What the six older service pages (components/services/LegacyServicePage.tsx) are made of. */
const LEGACY_SERVICE_SOURCES = ["lib/service-pages.ts", "components/services/LegacyServicePage.tsx"];

/** What /about and /contact are made of. */
const COMPANY_SOURCES = ["lib/pages.ts", "components/company/CompanyPageView.tsx", "lib/contact.ts"];

/** Data files that feed more than one page, keyed by the route they belong to. */
const EXTRA_SOURCES: Readonly<Record<string, readonly string[]>> = {
  "": ["app/page.tsx", "lib/home.ts", "lib/security.ts", "lib/kits.ts", "lib/nfc.ts", "lib/products.ts"],
  "/services/cctv-surveillance": ["lib/security.ts"],
  "/schools": ["lib/schools.ts", "lib/kits.ts"],
  "/kits": ["lib/kits.ts"],
  "/nfc": ["lib/nfc.ts", "components/nfc/NfcPage.tsx"],
  "/lab": ["lib/lab.ts"],
  "/bootcamp": ["lib/bootcamp.ts", "lib/bootcamp-page.ts"],
  "/studio": ["lib/studio.ts"],
  "/efc": ["lib/efc.ts", "components/efc/EfcLive.tsx"],
  "/products": ["lib/products.ts"],
  "/portfolio": ["lib/portfolio.ts", "components/portfolio/PortfolioIndex.tsx"],
  "/services/ai-machine-learning": PRACTICE_SOURCES,
  "/services/web-design-development": PRACTICE_SOURCES,
  "/services/data-analytics-science": PRACTICE_SOURCES,
  "/services/robotics-automation": PRACTICE_SOURCES,
  "/services/3d-technologies": LEGACY_SERVICE_SOURCES,
  "/services/cybersecurity": LEGACY_SERVICE_SOURCES,
  "/services/digital-marketing": LEGACY_SERVICE_SOURCES,
  "/services/drone-technology": LEGACY_SERVICE_SOURCES,
  "/services/networking": LEGACY_SERVICE_SOURCES,
  "/services/renewable-energy": LEGACY_SERVICE_SOURCES,
  "/about": COMPANY_SOURCES,
  "/contact": COMPANY_SOURCES,
};

/** Top-level routes rendered by the shared app/[page]/page.tsx template. */
const TEMPLATE_PAGES = new Set(["/about", "/contact"]);

/**
 * Source files for one route, most specific first. Every route gets at least
 * one file, so app/sitemap.ts can always ask git about something.
 */
export function sourcesFor(route: string): string[] {
  const own = route === "" ? [] : route.startsWith("/products/") ? ["app/products/[slug]/page.tsx", "lib/products.ts"]
    : route.startsWith("/portfolio/") ? ["app/portfolio/[slug]/page.tsx", "lib/portfolio.ts", "components/portfolio/CaseStudy.tsx"]
    : TEMPLATE_PAGES.has(route) ? ["app/[page]/page.tsx"]
    : [`app${route}/page.tsx`];
  return [...new Set([...own, ...(EXTRA_SOURCES[route] ?? [])])];
}

/** Latest of several ISO dates, or undefined when there are none. */
export function latest(dates: readonly (string | undefined)[]): string | undefined {
  const valid = dates.filter((d): d is string => typeof d === "string" && !Number.isNaN(Date.parse(d)));
  if (valid.length === 0) return undefined;
  return valid.reduce((a, b) => (Date.parse(a) >= Date.parse(b) ? a : b));
}
