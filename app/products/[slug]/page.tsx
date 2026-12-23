import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ProductPageLive from "@/components/products/ProductPageLive";
import ProductsCta from "@/components/products/ProductsCta";
import { getContent } from "@/lib/content";
import { PRODUCT_SLUGS, productBySlug } from "@/lib/products";
import { pageMetadata, productDescription } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

/**
 * The published copy wins; lib/products.ts covers a slug the admin has since
 * removed. lib/site.ts PUBLIC_ROUTES (and so the sitemap and verify-seo) list
 * every lib slug, so each of those must still export a page, never a 404.
 */
const bySlug = (slug: string) =>
  getContent("products").data.find((p) => p.slug === slug) ?? productBySlug(slug);

/** Union of published and lib slugs; app/sitemap.ts lists the same set. */
export function generateStaticParams() {
  const slugs = new Set([...getContent("products").data.map((p) => p.slug), ...PRODUCT_SLUGS]);
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = bySlug((await params).slug);
  if (!product) return {};
  return pageMetadata({
    path: `/products/${product.slug}`,
    title: product.name,
    description: productDescription(product.tagline, product.sector),
    ogSlug: "products",
    ogAlt: `${product.name}, a product built by OKHub`,
  });
}

export default async function ProductPage({ params }: Params) {
  const product = bySlug((await params).slug);
  if (!product) notFound();

  const products = getContent("products");

  return (
    <main>
      <ProductPageLive initial={products} fallback={product} builtSlugs={products.data.map((p) => p.slug)} />
      <ProductsCta />
    </main>
  );
}
