import { execFileSync } from "node:child_process";

import type { MetadataRoute } from "next";

import { getContent } from "@/lib/content";
import { PUBLIC_ROUTES, SITE_URL } from "@/lib/site";
import { latest, sourcesFor } from "@/lib/sitemap";

export const dynamic = "force-static";

/** Home gets top priority, section indexes next, leaf pages below that. */
function priorityFor(route: string): number {
  if (route === "") return 1;
  return route.split("/").length > 2 ? 0.6 : 0.8;
}

/**
 * Date of the last commit that touched any of the files, or undefined when
 * git is not available (a build from a tarball). An absent <lastmod> is
 * correct there; a made-up one is not.
 */
function lastCommitDate(files: readonly string[]): string | undefined {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...files], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out === "" ? undefined : out;
  } catch {
    return undefined;
  }
}

/**
 * PUBLIC_ROUTES plus products and portfolio projects published from the admin
 * panel that are not in lib/ yet. app/products/[slug] and app/portfolio/[slug]
 * export a page for each.
 */
function routes(): string[] {
  const products = getContent("products").data.map((p) => `/products/${p.slug}`);
  const portfolio = getContent("portfolio").data.map((p) => `/portfolio/${p.slug}`);
  return [...new Set([...PUBLIC_ROUTES, ...products, ...portfolio])];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return routes().map((route) => {
    const lastModified = latest([lastCommitDate(sourcesFor(route))]);
    return {
      // trailingSlash: true is set in next.config.ts, so the canonical URL of
      // every non-home route ends in "/". Emitting the unslashed form here would
      // list URLs that 301 rather than the ones actually served.
      url: route === "" ? `${SITE_URL}/` : `${SITE_URL}${route}/`,
      ...(lastModified !== undefined ? { lastModified } : {}),
      changeFrequency: "monthly" as const,
      priority: priorityFor(route),
    };
  });
}
