import Link from "next/link";
import { ArrowUpRight, Globe } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import type { Product } from "@/lib/products";

import { urlLabel } from "./links";

/**
 * One product as a card that lights up under the pointer. `feature` is the
 * large bento tile: it adds the first summary paragraph. The public URL is
 * shown as a label, not a link, because the whole card is already a link.
 */
export default function ProductCard({
  product,
  href,
  feature = false,
  stackLimit = 4,
  headingLevel = "h3",
}: {
  product: Product;
  href: string;
  feature?: boolean;
  stackLimit?: number;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const shown = product.stack.slice(0, stackLimit);
  const more = product.stack.length - shown.length;

  return (
    <Link
      href={href}
      className="group block h-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary"
    >
      <SpotlightCard className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">{product.sector}</span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-black/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-ink motion-reduce:transition-none dark:text-white/30"
            aria-hidden="true"
          />
        </div>

        <Heading
          className={`mt-4 font-display font-semibold tracking-[-0.02em] text-black dark:text-white ${feature ? "text-3xl sm:text-4xl" : "text-2xl"}`}
        >
          {product.name}
        </Heading>
        <p className={`mt-2 text-black/70 dark:text-white/70 ${feature ? "text-lg" : ""}`}>{product.tagline}</p>

        {feature && product.summary[0] !== undefined && (
          <p className="mt-4 text-sm leading-6 text-black/60 dark:text-white/60">{product.summary[0]}</p>
        )}

        <div className="mt-auto pt-6">
          {product.url && (
            <p className="mb-3 inline-flex items-center gap-1.5 text-xs text-gold-ink">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {urlLabel(product.url)}
            </p>
          )}
          <ul className="flex flex-wrap gap-1.5" aria-label={`${product.name} is built with`}>
            {shown.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-black/10 bg-black/[0.02] px-2.5 py-0.5 text-xs text-black/60 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/60"
              >
                {tech}
              </li>
            ))}
            {more > 0 && <li className="px-1 py-0.5 text-xs text-black/45 dark:text-white/45">+{more}</li>}
          </ul>
        </div>
      </SpotlightCard>
    </Link>
  );
}
