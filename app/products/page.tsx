import type { Metadata } from "next";

import ProductsCta from "@/components/products/ProductsCta";
import ProductsIndex from "@/components/products/ProductsIndex";
import ReelsSection from "@/components/ReelsSection";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/products",
  title: "Products",
  description:
    "Software built by OKHub Technology in Ibadan: LogSME, PARSIL, NILERA, OKROBO, OICS, SmartEyes and more, for commerce, mapping, health, education and security.",
  ogSlug: "products",
  ogAlt: "Software OKHub has built",
});

/**
 * The product catalogue. Built from getContent("products") (the API snapshot,
 * or lib/products.ts when there is none) and kept in step with the admin
 * panel by ProductsIndex once it is on screen.
 */
export default function ProductsPage() {
  const products = getContent("products");
  const builtSlugs = products.data.map((p) => p.slug);

  return (
    <main>
      <ProductsIndex initial={products} builtSlugs={builtSlugs} />
      <ReelsSection heading="A few of them, on video." />
      <ProductsCta />
    </main>
  );
}
