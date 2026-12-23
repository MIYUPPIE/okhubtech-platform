import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe } from "lucide-react";

import { ReelCard } from "@/components/ReelsSection";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { REELS } from "@/lib/contact";
import type { Product } from "@/lib/products";

import ProductCard from "./ProductCard";
import { productHref, urlLabel } from "./links";

const card = "rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5";

/**
 * Three other products to read next: the same sector first, then the rest in
 * catalogue order.
 */
export function relatedProducts(product: Product, all: readonly Product[]): Product[] {
  const rest = all.filter((p) => p.slug !== product.slug);
  return [...rest.filter((p) => p.sector === product.sector), ...rest.filter((p) => p.sector !== product.sector)].slice(0, 3);
}

/**
 * One product's page. Used by the static /products/<slug> pages and by the
 * client-rendered /products/view page, so both look the same.
 */
export default function ProductDetail({
  product,
  all,
  built,
}: {
  product: Product;
  all: readonly Product[];
  built: ReadonlySet<string>;
}) {
  const reel = product.reel ? REELS.find((r) => r.id === product.reel) : undefined;
  const others = relatedProducts(product, all);
  const [lead, ...rest] = product.summary;

  return (
    <>
      <nav aria-label="Breadcrumb" className="container-default pt-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm text-black/60 transition hover:text-black dark:text-white/60 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All products
        </Link>
      </nav>

      <PageHero
        eyebrow={product.sector}
        title={product.name}
        intro={<p>{product.tagline}</p>}
        actions={
          <>
            {product.url && (
              <a href={product.url} target="_blank" rel="noreferrer" className="btn-primary">
                <Globe className="h-4 w-4" aria-hidden="true" /> {urlLabel(product.url)}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <Link href="/contact" className={product.url ? "btn-secondary" : "btn-primary"}>
              Build something like this <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        }
        aside={
          <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
            <div className="rounded-[calc(1.6rem-1.5px)] bg-white/95 p-6 sm:p-7 dark:bg-[#0c0c0c]">
              <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Built with</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {product.stack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-black/10 bg-black/[0.02] px-3 py-1 text-sm text-black/75 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/75"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-black/10 pt-5 dark:border-white/10">
                <div>
                  <dt className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Sector</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-black dark:text-white">{product.sector}</dd>
                </div>
                {product.url && (
                  <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Web</dt>
                    <dd className="mt-1 break-all font-display text-lg font-semibold">
                      <a href={product.url} target="_blank" rel="noreferrer" className="text-gold-ink underline-offset-4 hover:underline">
                        {urlLabel(product.url)}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        }
      />

      <section className="container-default section-shell" aria-labelledby="overview">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Overview</p>
            <h2 id="overview" className="sr-only">
              About {product.name}
            </h2>
            {lead !== undefined && (
              <p className="mt-4 font-display text-2xl leading-snug tracking-[-0.01em] text-black sm:text-[1.7rem] dark:text-white">
                {lead}
              </p>
            )}
            <div className="mt-6 space-y-5 border-l-2 border-gold-primary/60 pl-6">
              {rest.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="text-lg leading-8 text-black/75 dark:text-white/75">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {reel && (
              <div>
                <p className="mb-3 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">See it working</p>
                <ReelCard reel={reel} />
              </div>
            )}
            <div className={card}>
              <p className="font-display text-xl font-semibold text-black dark:text-white">Build something like this</p>
              <Link href="/contact" className="btn-primary mt-5 w-full">
                Talk to us about a build <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="container-default section-shell" aria-labelledby="how-built">
        <SectionHeader id="how-built" eyebrow="Engineering" title="How it is built" />
        <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {product.highlights.map((highlight, i) => (
            <li key={highlight} className={i === 0 ? "md:col-span-2" : ""}>
              <SpotlightCard className="h-full">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-primary font-display text-sm font-bold text-black">
                  {i + 1}
                </span>
                <p className={`mt-4 text-black/80 dark:text-white/80 ${i === 0 ? "text-lg leading-8" : "leading-7"}`}>{highlight}</p>
              </SpotlightCard>
            </li>
          ))}
        </ol>
      </section>

      {others.length > 0 && (
        <section className="container-default section-shell" aria-labelledby="other-products">
          <SectionHeader
            id="other-products"
            eyebrow="Keep reading"
            title="Other products"
            action={
              <Link href="/products" className="btn-secondary">
                All products <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {others.map((other) => (
              <li key={other.slug}>
                <ProductCard product={other} href={productHref(other.slug, built)} stackLimit={3} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
