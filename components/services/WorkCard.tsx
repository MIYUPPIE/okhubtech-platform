import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import type { WorkRef } from "@/lib/practices";
import type { Product } from "@/lib/products";

import { body, eyebrow } from "./ui";

/** What a product card shows: the rest of the product stays on its own page. */
export type ProductCardData = Pick<Product, "slug" | "name" | "tagline" | "sector">;

/**
 * One piece of work on a practice page, lit under the pointer.
 *
 * Product names and taglines come from the product list, so they cannot
 * drift from the product pages; a slug that no longer resolves renders
 * nothing rather than a broken card. Portfolio cards use the title the gate
 * has checked against the portfolio page itself.
 */
export default function WorkCard({
  work,
  products,
  wide = false,
}: {
  work: WorkRef;
  products: ReadonlyMap<string, ProductCardData>;
  wide?: boolean;
}) {
  const title = `font-display font-semibold text-black dark:text-white ${wide ? "text-2xl" : "text-xl"}`;
  const arrow = (
    <ArrowUpRight
      className="h-5 w-5 shrink-0 text-black/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-ink motion-reduce:transition-none dark:text-white/30"
      aria-hidden="true"
    />
  );

  if (work.kind === "product") {
    const p = products.get(work.slug);
    if (p === undefined) return null;
    return (
      <Link href={`/products/${p.slug}`} className="group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary">
        <SpotlightCard className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4">
            <span className={eyebrow}>Product · {p.sector}</span>
            {arrow}
          </div>
          <span className={`mt-6 ${title}`}>{p.name}</span>
          <span className={`mt-2 text-sm leading-6 ${body}`}>{p.tagline}</span>
        </SpotlightCard>
      </Link>
    );
  }

  return (
    <Link href={`/portfolio/${work.slug}`} className="group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary">
      <SpotlightCard className="flex h-full flex-col">
        {work.image !== undefined && (
          <span className={`relative -mx-6 -mt-6 mb-5 block overflow-hidden rounded-t-3xl ${wide ? "h-60" : "h-44"}`}>
            <Image
              src={work.image}
              alt={work.title}
              fill
              sizes={wide ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
              className="object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </span>
        )}
        <div className="flex items-start justify-between gap-4">
          <span className={eyebrow}>{work.technique ?? "Portfolio"}</span>
          {arrow}
        </div>
        <span className={`${work.image === undefined ? "mt-6" : "mt-2"} ${title}`}>{work.title}</span>
        {work.summary !== undefined && <span className={`mt-2 text-sm leading-6 ${body}`}>{work.summary}</span>}
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-gold-ink">Read the build</span>
      </SpotlightCard>
    </Link>
  );
}
