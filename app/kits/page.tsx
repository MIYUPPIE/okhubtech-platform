import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

import DiscountBand from "@/components/kits/DiscountBand";
import KitGrid from "@/components/kits/KitGrid";
import LeadButton from "@/components/leads/LeadButton";
import KitJumpList from "@/components/kits/KitJumpList";
import KitMosaic from "@/components/kits/KitMosaic";
import { KitsProvider, KitsSummary } from "@/components/kits/LiveKits";
import PromiseGrid from "@/components/kits/PromiseGrid";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import { getContent } from "@/lib/content";
import { KIT_PROMISES, naira } from "@/lib/kits";
import { pageMetadata } from "@/lib/seo";

/**
 * /kits. Hybrid content: the catalogue is baked in at build time from the
 * admin's last published version (or lib/kits.ts when the API was down), and
 * <KitsProvider> swaps in a newer one in the browser. Everything computed in
 * code (promises, discount tiers) still comes from lib/kits.ts.
 */
const kits = getContent("kits");
const from = Math.min(...kits.data.map((k) => k.price));

export const metadata: Metadata = pageMetadata({
  path: "/kits",
  title: "Kits",
  description: `Arduino, ESP32, Raspberry Pi Pico, RFID and robot car kits from ${naira(from)}. Every part tested, with a free tutorial, code and a year of WhatsApp support.`,
  ogSlug: "kits",
  ogAlt: "An OKHub electronics starter kit laid out on white",
});

const support = KIT_PROMISES.find((p) => p.title === "Support")?.detail;
/**
 * "Ask on WhatsApp" opens the kit order form with no kit chosen yet: a kit
 * question is nearly always about which kit and how many, and the form
 * records it in the admin before WhatsApp opens. The message box carries
 * any other question.
 */
const askButton = (
  <LeadButton kind="kit_order" kits={kits.data} className="btn-primary">
    <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
  </LeadButton>
);

export default function KitsPage() {
  return (
    <main className="pb-16">
      <KitsProvider initial={kits}>
        <PageHero
          eyebrow="Kits"
          title="Electronics and robotics kits, tested before they ship."
          intro={
            <p>
              <KitsSummary />: a first Arduino, a 22-sensor box, robot cars, and WiFi robots you drive from your phone.
              Each one ships with a tutorial, the code, and a year of help from the engineers who run our robotics
              classes.
            </p>
          }
          actions={
            <>
              {askButton}
              <Link href="/schools#lab-packs" className="btn-secondary">
                Lab packs for schools <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          }
          aside={<KitMosaic />}
        />

        <section className="container-default pt-20 sm:pt-24" aria-labelledby="every-kit">
          <SectionHeader id="every-kit" eyebrow="With every kit" title="Tested, documented, supported." />
          <div className="mt-12">
            <PromiseGrid />
          </div>
        </section>

        <section className="container-default section-shell" aria-labelledby="catalogue">
          <SectionHeader id="catalogue" eyebrow="The catalogue" title="Pick a kit." />
          <div className="mt-8">
            <KitJumpList />
          </div>
          <div className="mt-10">
            <KitGrid />
          </div>
        </section>
      </KitsProvider>

      <section className="container-default section-shell" aria-labelledby="schools">
        <DiscountBand />
      </section>

      <CtaPanel
        title="Questions before you order?"
        body={support}
        actions={
          <>
            {askButton}
            <Link href="/schools" className="btn-secondary">
              The schools programme <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />
    </main>
  );
}
