"use client";

import { useMemo } from "react";
import { ArrowDown, FileText, Palette, Tag, Zap, type LucideIcon } from "lucide-react";

import NfcOrderForm from "@/components/nfc/NfcOrderForm";
import PageHero from "@/components/site/PageHero";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import { catalogueOf, pricingProblems, type NfcStep } from "@/lib/nfc";

const STEP_ICONS: Readonly<Record<NfcStep["icon"], LucideIcon>> = { tag: Tag, palette: Palette, zap: Zap, file: FileText };

/**
 * /nfc: the hero copy and the designer, both from the "nfc" document.
 *
 * The build bakes in one copy; once on screen, useLiveContent may swap in a
 * newer one from the admin. A newer copy is used only if its price table
 * passes pricingProblems() too, and then for everything at once: the hero,
 * the card list, the running total, the PDF and the WhatsApp caption all read
 * the same `catalogue`, so a customer can never see one price and be sent
 * another.
 */
export default function NfcPage({ initial }: { initial: Loaded<"nfc"> }) {
  const live = useLiveContent(initial);
  const doc = live !== initial.data && pricingProblems(live).length > 0 ? initial.data : live;
  const catalogue = useMemo(() => catalogueOf(doc), [doc]);
  const { hero } = doc;

  return (
    <div className="pb-24">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        intro={<p>{hero.intro}</p>}
        actions={
          <a href="#designer" className="btn-primary">
            {hero.cta} <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        }
      >
        <ol className="mt-12 grid max-w-3xl border-t border-[#d6d6d1] sm:grid-cols-2 dark:border-white/10">
          {hero.steps.map(({ icon, label }, i) => {
            const Icon = STEP_ICONS[icon] ?? Tag;
            return (
              <li
                key={label}
                className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 border-b border-[#d6d6d1] py-4 text-base text-[#0e0e0e] sm:odd:pr-6 sm:even:border-l sm:even:pl-6 dark:border-white/10 dark:text-white"
              >
                <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-medium">{label}</span>
                <Icon className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </PageHero>

      <section id="designer" className="container-default scroll-mt-24 pt-6" aria-label="NFC card designer and order form">
        <NfcOrderForm catalogue={catalogue} />
      </section>
    </div>
  );
}
