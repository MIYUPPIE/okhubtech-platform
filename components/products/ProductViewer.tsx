"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import PageHero from "@/components/site/PageHero";
import type { Loaded } from "@/lib/content";
import { useLiveContent } from "@/lib/content/live";

import ProductDetail from "./ProductDetail";

/** How long to wait for the live catalogue before saying a slug is unknown. useLiveContent gives up at 8s. */
const GIVE_UP_MS = 9000;

const SITE_TITLE = "OKHub Technology";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The slug in a URL hash ("#logsme" to "logsme"); "" when there is none or it is malformed. */
export function slugFromHash(hash: string): string {
  try {
    return decodeURIComponent(hash.replace(/^#/, "")).trim().toLowerCase();
  } catch {
    return "";
  }
}

/**
 * /products/view#<slug>: a product added in the admin panel after the last
 * build. The static export has no page for it, so this one reads the slug
 * from the hash and renders it from the live catalogue, with the same layout
 * as a built product page.
 */
export default function ProductViewer({
  initial,
  builtSlugs,
}: {
  initial: Loaded<"products">;
  builtSlugs: readonly string[];
}) {
  const products = useLiveContent(initial);
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => null,
  );
  const slug = hash === null ? null : slugFromHash(hash);
  const product = slug ? products.find((p) => p.slug === slug) : undefined;

  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaited(true), GIVE_UP_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (product) document.title = `${product.name} | ${SITE_TITLE}`;
  }, [product]);

  if (product) return <ProductDetail product={product} all={products} built={built} />;

  const empty = slug === "";
  const searching = slug === null || (!empty && !waited);

  return (
    <PageHero
      eyebrow="Products"
      title={searching ? "Loading product..." : "Product not found."}
      intro={
        searching ? (
          <p aria-live="polite">Fetching the latest catalogue.</p>
        ) : (
          <p>
            {empty ? "No product was named in this link." : `There is no product called "${slug}" in the catalogue.`} The
            full list is on the products page.
          </p>
        )
      }
      actions={
        searching ? undefined : (
          <Link href="/products" className="btn-primary">
            All products <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )
      }
    />
  );
}
