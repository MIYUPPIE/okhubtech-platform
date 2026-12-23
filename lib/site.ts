import { PRODUCT_SLUGS } from "./products";

/**
 * Canonical site configuration.
 *
 * Single source of truth for the deployed origin. The live site is
 * okhubtech.com; the previous `https://okhub.tech` fallback was shipping wrong
 * canonical URLs, og:url, og:image and sitemap <loc> values on every page.
 *
 * Override per-environment with SITE_URL (no trailing slash).
 */
export const SITE_URL = (process.env.SITE_URL ?? "https://okhubtech.com").replace(/\/$/, "");

/** Routes rendered by app/[page]/page.tsx (keys of its `pageContent` map). */
export const TOP_LEVEL_PAGES = [
  "about",
  "services",
  "portfolio",
  "contact",
] as const;

/**
 * Top-level routes that have their own file under app/ instead of a slot in the
 * pageContent map. A page moves here when it outgrows the shared template:
 * that template paints a permanent black gradient, so anything living in it
 * ignores the light theme.
 */
export const STANDALONE_PAGES = ["bootcamp", "efc", "kits", "lab", "nfc", "products", "schools", "studio"] as const;

/** Mirrors the directories under app/services/. */
export const SERVICE_SLUGS = [
  "3d-technologies",
  "ai-machine-learning",
  "cctv-surveillance",
  "cybersecurity",
  "data-analytics-science",
  "digital-marketing",
  "drone-technology",
  "networking",
  "renewable-energy",
  "robotics-automation",
  "web-design-development",
] as const;

/**
 * The slugs in lib/portfolio.ts, the seed of the "portfolio" content that
 * app/portfolio/[slug] renders. scripts/verify-portfolio.mjs fails if the two
 * lists differ. A project added in the admin after the build is not here; it
 * gets its page at the next build and is listed in the sitemap from the
 * content snapshot (app/sitemap.ts).
 */
export const PORTFOLIO_SLUGS = [
  "ai-agriculture",
  "ai-health-assistant",
  "credit-card-fraud",
  "ecommerce-transformation",
  "firefighting-robot",
  "hydroponics",
  "iot-home",
  "serving-robot",
  "sign-language-educator",
  "smart-campus",
  "speech-emotion",
  "utme-career-advisor",
] as const;

/** A valid slug under /portfolio/. Typing content against this turns a typo'd
 * project reference into a compile error instead of a dead link. */
export type PortfolioSlug = (typeof PORTFOLIO_SLUGS)[number];

/** Mirrors the directories under app/expertise/. */
/** Every /expertise page was merged into its /services page; see REDIRECTS. */
export const EXPERTISE_SLUGS = [] as const;

/**
 * Every publicly indexable route, as a site-root path with a leading slash and
 * no trailing slash ("" is the home page).
 *
 * Deliberately excludes /404 and /products/view (a client fallback for
 * products added after the build): they must not enter the sitemap.
 *
 * scripts/verify-export.mjs asserts this list matches what `next build`
 * actually wrote into out/, so it cannot silently drift from the app router.
 */
export const PUBLIC_ROUTES: string[] = [
  "",
  ...TOP_LEVEL_PAGES.map((p) => `/${p}`),
  ...STANDALONE_PAGES.map((p) => `/${p}`),
  ...PRODUCT_SLUGS.map((s) => `/products/${s}`),
  ...SERVICE_SLUGS.map((s) => `/services/${s}`),
  ...PORTFOLIO_SLUGS.map((s) => `/portfolio/${s}`),
  ...EXPERTISE_SLUGS.map((s) => `/expertise/${s}`),
];

/**
 * Retired routes and where they went. Each one is a 301 in public/.htaccess,
 * is not exported, and is linked from nowhere on the site;
 * scripts/verify-redirects.mjs checks all three.
 *
 * Each practice (AI, web, data, robotics) had three pages on one topic,
 * splitting its search ranking three ways; the /services page is the one kept.
 * /services/computer-vision-nlp repeated the vision and language work that
 * /services/ai-machine-learning already shows, so it went the same way.
 */
export const REDIRECTS: readonly { readonly from: string; readonly to: string }[] = [
  { from: "/ai", to: "/services/ai-machine-learning" },
  { from: "/expertise/ai-ml", to: "/services/ai-machine-learning" },
  { from: "/web", to: "/services/web-design-development" },
  { from: "/expertise/web-engineering", to: "/services/web-design-development" },
  { from: "/data", to: "/services/data-analytics-science" },
  { from: "/expertise/data-science", to: "/services/data-analytics-science" },
  { from: "/robotics", to: "/services/robotics-automation" },
  { from: "/expertise/robotics", to: "/services/robotics-automation" },
  { from: "/services/computer-vision-nlp", to: "/services/ai-machine-learning" },
];

/** Routes that exist in the export but must never be indexed. */
export const NOINDEX_ROUTES = [
  "/efc/dashboard",
  "/efc/judge",
  "/efc/organiser",
  "/efc/verify",
  "/portfolio/view",
  "/products/view",
] as const;
