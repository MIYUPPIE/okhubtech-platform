import Link from "next/link";
import { ArrowRight, School } from "lucide-react";

import { DISCOUNT_TIERS } from "@/lib/kits";

/** The school discount as a band: the tiers from DISCOUNT_TIERS, smallest first, and the way into /schools. */
export default function DiscountBand() {
  const tiers = DISCOUNT_TIERS.slice().reverse();

  return (
    <div className="grid gap-x-6 gap-y-12 border-y border-[#d6d6d1] py-14 sm:py-16 lg:grid-cols-12 lg:items-end dark:border-white/10">
      <div className="lg:col-span-7">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
          <School className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" /> Buying for a school or a lab
        </p>
        <h2
          id="schools"
          className="mt-4 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
        >
          {tiers.map((t) => `${Math.round(t.rate * 100)}% off ${t.minQty} or more kits`).join(", ")}.
        </h2>
        <p className="mt-5 max-w-xl text-lg text-black/70 dark:text-white/70">
          Counted across the whole order. We also train the teachers who will use them, and can run the lab with your
          staff until they take it over.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/schools" className="btn-primary">
            The schools programme <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/schools#lab-packs" className="btn-secondary">
            Lab packs for schools
          </Link>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-6 lg:col-span-5">
        {tiers.map((t) => (
          <li key={t.minQty} className="border-t border-[#d6d6d1] pt-5 dark:border-white/10">
            <span className="block font-display text-6xl font-semibold tracking-[-0.04em] text-[#0e0e0e] tabular-nums sm:text-7xl dark:text-white">
              {Math.round(t.rate * 100)}%
            </span>
            <span className="mt-2 block text-base text-black/70 dark:text-white/70">off {t.minQty} or more kits</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
