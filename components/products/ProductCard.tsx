import Link from "next/link";
import { ArrowUpRight, Globe } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import type { Product } from "@/lib/products";

import { urlLabel } from "./links";

/**
 * One product as a plain white card with a hairline edge. `feature` is the
 * wide tile at the head of a grid: it adds the first summary paragraph. The public URL is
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
      className="group block h-full rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white"
    >
      <SpotlightCard className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{product.sector}</span>
          <ArrowUpRight
            className="h-5 w-5 shrink-0 text-black/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0e0e0e] motion-reduce:transition-none dark:text-white/40 dark:group-hover:text-white"
            aria-hidden="true"
          />
        </div>

        <Heading
          className={`mt-5 font-display font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white ${feature ? "text-3xl sm:text-4xl" : "text-2xl"}`}
        >
          {product.name}
        </Heading>
        <p className={`mt-3 text-black/70 dark:text-white/70 ${feature ? "text-lg" : "text-base"}`}>{product.tagline}</p>

        {feature && product.summary[0] !== undefined && (
          <p className="mt-4 max-w-2xl text-base text-black/65 dark:text-white/65">{product.summary[0]}</p>
        )}

        <div className="mt-auto pt-7">
          {product.url && (
            <p className="mb-4 inline-flex items-center gap-2 text-sm text-black/65 dark:text-white/65">
              <Globe className="h-4 w-4 text-black/50 dark:text-white/50" aria-hidden="true" />
              {urlLabel(product.url)}
            </p>
          )}
          <ul className="flex flex-wrap gap-2" aria-label={`${product.name} is built with`}>
            {shown.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/65 dark:border-white/10 dark:text-white/65"
              >
                {tech}
              </li>
            ))}
            {more > 0 && <li className="px-1 py-1 text-sm text-black/50 dark:text-white/50">+{more}</li>}
          </ul>
        </div>
      </SpotlightCard>
    </Link>
  );
}
