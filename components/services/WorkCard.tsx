import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import type { WorkRef } from "@/lib/practices";
import type { Product } from "@/lib/products";

import { arrow, body, cardTitle, eyebrow, focusRing } from "./ui";

/** What a product card shows: the rest of the product stays on its own page. */
export type ProductCardData = Pick<Product, "slug" | "name" | "tagline" | "sector">;

/**
 * One piece of work on a practice page: the site's one card, with the
 * project photo across its top when there is one.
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
  const linkClass = `group block h-full ${focusRing}`;
  const head = (label: string) => (
    <div className="flex items-start justify-between gap-4">
      <span className={eyebrow}>{label}</span>
      <ArrowUpRight className={arrow} aria-hidden="true" />
    </div>
  );

  if (work.kind === "product") {
    const p = products.get(work.slug);
    if (p === undefined) return null;
    return (
      <Link href={`/products/${p.slug}`} className={linkClass}>
        <SpotlightCard className="flex h-full flex-col">
          {head(`Product · ${p.sector}`)}
          <span className={`mt-8 ${cardTitle}`}>{p.name}</span>
          <span className={`mt-3 text-base leading-7 ${body}`}>{p.tagline}</span>
        </SpotlightCard>
      </Link>
    );
  }

  return (
    <Link href={`/portfolio/${work.slug}`} className={linkClass}>
      <SpotlightCard className="flex h-full flex-col">
        {work.image !== undefined && (
          <span className={`relative -mx-7 -mt-7 mb-7 block overflow-hidden rounded-t-xl ${wide ? "aspect-[16/7]" : "aspect-[16/10]"}`}>
            <Image
              src={work.image}
              alt={work.title}
              fill
              sizes={wide ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"}
              className="object-cover"
            />
          </span>
        )}
        {head(work.technique ?? "Portfolio")}
        <span className={`${work.image === undefined ? "mt-8" : "mt-3"} ${cardTitle}`}>{work.title}</span>
        {work.summary !== undefined && <span className={`mt-3 text-base leading-7 ${body}`}>{work.summary}</span>}
        <span className="mt-auto pt-6 text-base font-medium text-[#0e0e0e] underline-offset-4 group-hover:underline dark:text-white">
          Read the build
        </span>
      </SpotlightCard>
    </Link>
  );
}
