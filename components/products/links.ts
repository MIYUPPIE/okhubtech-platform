/**
 * Where a product card points.
 *
 * A slug that existed at build time has its own static page. A product added
 * in the admin panel after the build does not, so it opens in the
 * client-rendered /products/view page instead, keyed by the URL hash.
 */
export function productHref(slug: string, built: ReadonlySet<string>): string {
  return built.has(slug) ? `/products/${slug}` : `/products/view#${slug}`;
}

/** A product URL as a short label: the host and path, no scheme. */
export function urlLabel(url: string): string {
  return url.replace(/^https:\/\//, "");
}
