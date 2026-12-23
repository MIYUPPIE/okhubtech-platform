"use client";

import { useMemo } from "react";

import type { Loaded } from "@/lib/content";
import { useLiveContent } from "@/lib/content/live";
import type { Product } from "@/lib/products";

import ProductDetail from "./ProductDetail";

/**
 * A static /products/<slug> page that follows the admin panel. The HTML is
 * built from `fallback`; once on screen, a newer published edit of the same
 * product replaces it. If the live list no longer has this slug, the built
 * copy stays, so a page that was exported never goes blank.
 */
export default function ProductPageLive({
  initial,
  fallback,
  builtSlugs,
}: {
  initial: Loaded<"products">;
  fallback: Product;
  builtSlugs: readonly string[];
}) {
  const products = useLiveContent(initial);
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const product = products.find((p) => p.slug === fallback.slug) ?? fallback;

  return <ProductDetail product={product} all={products} built={built} />;
}
