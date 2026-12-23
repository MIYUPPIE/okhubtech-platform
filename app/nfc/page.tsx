import type { Metadata } from "next";
import { ArrowDown, FileText, Palette, Tag, Zap } from "lucide-react";

import NfcOrderForm from "@/components/nfc/NfcOrderForm";
import PageHero from "@/components/site/PageHero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/nfc",
  ogSlug: "nfc",
  ogAlt: "Custom NFC cards from OKHub: design, price and order online",
  title: "Order custom NFC cards",
  description:
    "Design your own NFC business card online in Nigeria: choose the chip, finish and quantity, see the price live, and order from OKHub on WhatsApp.",
});

/** The hero copy, one step per chip. The ordering tool itself is components/nfc/. */
const STEPS = [
  { icon: Tag, label: "Pick your card" },
  { icon: Palette, label: "Lay out the artwork" },
  { icon: Zap, label: "Say what a tap should do" },
  { icon: FileText, label: "PDF order sheet to WhatsApp" },
] as const;

export default function NfcPage() {
  return (
    <div className="pb-24">
      <PageHero
        eyebrow="NFC cards"
        title="Design it. Price it. Order it."
        intro={
          <p>
            Pick your card, lay out the artwork right here, and say what a tap should do. The price updates as you
            choose. When you finish, we build a PDF order sheet with your name on it and send it to OKHub on WhatsApp.
          </p>
        }
        actions={
          <a href="#designer" className="btn-primary">
            Start designing <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        }
      >
        <ol className="mt-12 grid max-w-3xl border-t border-[#d6d6d1] sm:grid-cols-2 dark:border-white/10">
          {STEPS.map(({ icon: Icon, label }, i) => (
            <li
              key={label}
              className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 border-b border-[#d6d6d1] py-4 text-base text-[#0e0e0e] sm:odd:pr-6 sm:even:border-l sm:even:pl-6 dark:border-white/10 dark:text-white"
            >
              <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-medium">{label}</span>
              <Icon className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </PageHero>

      <section id="designer" className="container-default scroll-mt-24 pt-6" aria-label="NFC card designer and order form">
        <NfcOrderForm />
      </section>
    </div>
  );
}
