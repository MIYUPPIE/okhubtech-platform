/**
 * Where a portfolio card points.
 *
 * A slug that existed at build time has its own static page. A project added
 * in the admin panel after the build does not, so it opens in the
 * client-rendered /portfolio/view page instead, keyed by the URL hash.
 */
export function portfolioHref(slug: string, built: ReadonlySet<string>): string {
  return built.has(slug) ? `/portfolio/${slug}` : `/portfolio/view#${slug}`;
}
