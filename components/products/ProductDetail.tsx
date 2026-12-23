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

const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";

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
          <div className="border-t border-[#d6d6d1] pt-6 dark:border-white/10">
            <p className={eyebrow}>Built with</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {product.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/75 dark:border-white/10 dark:text-white/75"
                >
                  {tech}
                </li>
              ))}
            </ul>
            <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-[#d6d6d1] pt-6 dark:border-white/10">
              <div>
                <dt className={eyebrow}>Sector</dt>
                <dd className="mt-2 font-display text-xl font-semibold text-[#0e0e0e] dark:text-white">{product.sector}</dd>
              </div>
              {product.url && (
                <div>
                  <dt className={eyebrow}>Web</dt>
                  <dd className="mt-2 break-all font-display text-xl font-semibold">
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0e0e0e] underline decoration-[#d6d6d1] underline-offset-4 hover:decoration-[#0e0e0e] dark:text-white dark:decoration-white/30 dark:hover:decoration-white"
                    >
                      {urlLabel(product.url)}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        }
      />

      <section className="container-default section-shell" aria-labelledby="overview">
        <div className="grid gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="max-w-3xl lg:col-span-8">
            <p className={eyebrow}>Overview</p>
            <h2 id="overview" className="sr-only">
              About {product.name}
            </h2>
            {lead !== undefined && (
              <p className="mt-5 font-display text-2xl font-medium leading-snug tracking-[-0.015em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                {lead}
              </p>
            )}
            <div className="mt-8 space-y-5">
              {rest.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="text-lg text-black/70 dark:text-white/70">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            {reel && (
              <div>
                <p className={`mb-4 ${eyebrow}`}>See it working</p>
                <ReelCard reel={reel} />
              </div>
            )}
            <SpotlightCard>
              <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
                Build something like this
              </p>
              <Link href="/contact" className="btn-primary mt-6 w-full">
                Talk to us about a build <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </SpotlightCard>
          </aside>
        </div>
      </section>

      <section className="container-default section-shell" aria-labelledby="how-built">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader id="how-built" eyebrow="Engineering" title="How it is built" />
          </div>
          <ol className="lg:col-span-8">
            {product.highlights.map((highlight, i) => (
              <li
                key={highlight}
                className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 border-t border-[#d6d6d1] py-7 last:border-b sm:grid-cols-[4rem_1fr] dark:border-white/10"
              >
                <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-lg text-black/80 dark:text-white/80">{highlight}</p>
              </li>
            ))}
          </ol>
        </div>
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
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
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
