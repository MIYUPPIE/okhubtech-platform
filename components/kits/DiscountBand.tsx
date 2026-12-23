import Link from "next/link";
import { ArrowRight, School } from "lucide-react";

import { DISCOUNT_TIERS } from "@/lib/kits";

/** The school discount as a band: the tiers from DISCOUNT_TIERS, smallest first, and the way into /schools. */
export default function DiscountBand() {
  const tiers = DISCOUNT_TIERS.slice().reverse();

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-gradient-to-br from-[#fff7d6] via-[#fbf8ee] to-white p-8 sm:p-12 dark:border-white/10 dark:from-[#141414] dark:via-[#0b0b0b] dark:to-[#0b0b0b]">
      <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
            <School className="h-4 w-4 text-gold-ink" aria-hidden="true" /> Buying for a school or a lab
          </p>
          <h2 id="schools" className="mt-4 font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white">
            {tiers.map((t) => `${Math.round(t.rate * 100)}% off ${t.minQty} or more kits`).join(", ")}.
          </h2>
          <p className="mt-4 max-w-xl text-black/70 dark:text-white/70">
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

        <ul className="grid grid-cols-2 gap-4">
          {tiers.map((t) => (
            <li
              key={t.minQty}
              className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5"
            >
              <span className="block font-display text-5xl font-semibold tracking-[-0.04em] text-gold-ink">
                {Math.round(t.rate * 100)}%
              </span>
              <span className="mt-2 block text-sm text-black/70 dark:text-white/70">off {t.minQty} or more kits</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
