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
          <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
            <div className="rounded-[calc(1.6rem-1.5px)] bg-white/95 p-6 sm:p-7 dark:bg-[#0c0c0c]">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <p className="font-display text-4xl font-semibold text-black dark:text-white">{products.length}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Products</p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <p className="font-display text-4xl font-semibold text-black dark:text-white">{sectors.length}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Sectors</p>
                </div>
              </div>
              <p className="mt-6 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Browse by sector</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {sectors.map(([name, count]) => (
                  <li key={name}>
                    <a
                      href="#catalogue"
                      onClick={() => pick(name)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-xs text-black/70 transition hover:border-black/30 hover:text-black dark:border-white/10 dark:text-white/70 dark:hover:border-white/30 dark:hover:text-white"
                    >
                      {name}
                      <span className="tabular-nums text-black/40 dark:text-white/40">{count}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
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
          <ul className="mt-8 grid auto-rows-fr grid-flow-dense gap-5 md:grid-cols-2 lg:grid-cols-3">
            {withUrl.map((product, i) => (
              <li key={product.slug} className={i === 0 ? "md:col-span-2 lg:row-span-2" : ""}>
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

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter products by sector">
          {[[ALL, products.length] as const, ...sectors].map(([name, count]) => {
            const on = active === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => pick(name)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-primary ${
                  on
                    ? "border-transparent bg-gold-primary font-semibold text-black"
                    : "border-black/12 text-black/70 hover:border-black/35 hover:text-black dark:border-white/15 dark:text-white/70 dark:hover:border-white/40 dark:hover:text-white"
                }`}
              >
                {name}
                <span className={`tabular-nums text-xs ${on ? "text-black/60" : "text-black/40 dark:text-white/40"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          {active === ALL ? `Showing all ${shown.length} products` : `Showing ${shown.length} ${active} products`}
        </p>

        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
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

