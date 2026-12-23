import type { Metadata } from "next";

import ProductViewer from "@/components/products/ProductViewer";
import ProductsCta from "@/components/products/ProductsCta";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

/**
 * /products/view#<slug>: products added in the admin panel after the last
 * build. The slug lives in the hash, so one static file serves all of them;
 * the next build gives each its own /products/<slug> page. Kept out of
 * search results: the built pages are the canonical ones.
 */
export const metadata: Metadata = pageMetadata({
  path: "/products/view",
  title: "Product",
  description:
    "A product from the OKHub Technology catalogue, software built in Ibadan, Nigeria, shown from the latest published list.",
  ogSlug: "products",
  ogAlt: "Software OKHub has built",
  noindex: true,
});

export default function ProductViewPage() {
  const products = getContent("products");

  return (
    <main>
      <ProductViewer initial={products} builtSlugs={products.data.map((p) => p.slug)} />
      <ProductsCta />
    </main>
  );
}
