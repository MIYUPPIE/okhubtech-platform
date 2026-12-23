"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import type { Loaded } from "@/lib/content";
import { useLiveContent } from "@/lib/content/live";

import ProductCard from "./ProductCard";
import { productHref } from "./links";

const ALL = "All";

/**
 * The /products index. Renders from the build-time catalogue, then swaps in
 * the admin panel's latest published list once it is on screen. Products the
 * build has no page for link to /products/view#<slug>.
 */
export default function ProductsIndex({
  initial,
  builtSlugs,
}: {
  initial: Loaded<"products">;
  builtSlugs: readonly string[];
}) {
  const products = useLiveContent(initial);
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const [sector, setSector] = useState<string>(ALL);

  const sectors = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) counts.set(p.sector, (counts.get(p.sector) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [products]);

  const withUrl = products.filter((p) => p.url);
  // A sector that disappears in a live update must not leave an empty grid.
  const active = sector === ALL || sectors.some(([s]) => s === sector) ? sector : ALL;
  const shown = active === ALL ? products : products.filter((p) => p.sector === active);

  const pick = (next: string) => setSector(next);

  return (
    <>
      <PageHero
        eyebrow="Products"
        title="Software we have built and shipped."
        intro={
          <p>
            {products.length} products across {sectors.length} sectors: commerce, mapping, health, education, language,
            security, automation, media and the public sector. Most were built for conditions the usual tooling assumes
            away: no signal in the field, no broadband in the building, no GPU worth the name, and a customer who is
            already on WhatsApp and not coming to your website.
          </p>
        }
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              Talk to us about a build <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/kits" className="btn-secondary">
              Electronics &amp; robotics kits
            </Link>
            <Link href="/portfolio" className="btn-secondary">
              Hardware &amp; research work
            </Link>
            <Link href="/lab" className="btn-secondary">
              The lab: research &amp; prototypes
            </Link>
          </>
        }
        aside={
          <div>
            <div className="grid grid-cols-2 gap-6 border-t border-[#d6d6d1] pt-6 dark:border-white/10">
              <div>
                <p className="font-display text-6xl font-semibold tracking-[-0.04em] text-[#0e0e0e] tabular-nums sm:text-7xl dark:text-white">
                  {products.length}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Products</p>
              </div>
              <div>
                <p className="font-display text-6xl font-semibold tracking-[-0.04em] text-[#0e0e0e] tabular-nums sm:text-7xl dark:text-white">
                  {sectors.length}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Sectors</p>
              </div>
            </div>
            <p className="mt-10 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
              Browse by sector
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {sectors.map(([name, count]) => (
                <li key={name}>
                  <a
                    href="#catalogue"
                    onClick={() => pick(name)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/75 transition hover:border-[#0e0e0e] hover:text-[#0e0e0e] dark:border-white/10 dark:text-white/75 dark:hover:border-white/50 dark:hover:text-white"
                  >
                    {name}
                    <span className="tabular-nums text-black/45 dark:text-white/45">{count}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        }
      />

      {withUrl.length > 0 && (
        <section className="container-default section-shell" aria-labelledby="public">
          <SectionHeader
            id="public"
            eyebrow="On the web"
            title="Products with a public address."
            intro={`${withUrl.length} of the ${products.length} have a site you can open.`}
          />
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {withUrl.map((product, i) => (
              <li key={product.slug} className={i === 0 ? "md:col-span-2" : ""}>
                <ProductCard product={product} href={productHref(product.slug, built)} feature={i === 0} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-default section-shell scroll-mt-24" id="catalogue" aria-labelledby="all-products">
        <SectionHeader
          id="all-products"
          eyebrow="The catalogue"
          title={`All ${products.length} products.`}
          intro="Filter by sector, or open any product for how it is built."
        />

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter products by sector">
          {[[ALL, products.length] as const, ...sectors].map(([name, count]) => {
            const on = active === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => pick(name)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white ${
                  on
                    ? "border-[#0e0e0e] bg-[#0e0e0e] font-semibold text-white dark:border-white dark:bg-white dark:text-[#0e0e0e]"
                    : "border-[#d6d6d1] text-black/75 hover:border-[#0e0e0e] hover:text-[#0e0e0e] dark:border-white/10 dark:text-white/75 dark:hover:border-white/50 dark:hover:text-white"
                }`}
              >
                {name}
                <span className={`tabular-nums ${on ? "text-white/65 dark:text-black/60" : "text-black/45 dark:text-white/45"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          {active === ALL ? `Showing all ${shown.length} products` : `Showing ${shown.length} ${active} products`}
        </p>

        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} href={productHref(product.slug, built)} headingLevel="h3" />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

