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
        <ol className="mt-8 flex flex-wrap gap-2">
          {STEPS.map(({ icon: Icon, label }, i) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-1.5 text-xs text-black/75 dark:border-white/10 dark:bg-white/5 dark:text-white/75"
            >
              <span className="grid h-5 w-5 place-items-center rounded-full bg-gold-primary text-[10px] font-bold text-black">{i + 1}</span>
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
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
