import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";

import JsonLd from "@/components/JsonLd";
import GatePassFrame from "@/components/services/GatePassFrame";
import {
  Courses,
  Equipment,
  InstallSteps,
  QuotePanel,
  Related,
  SecurityLive,
  TrackCards,
  TrackIntro,
} from "@/components/services/SecurityLive";
import PageHero from "@/components/site/PageHero";
import { EMAIL, whatsappLink } from "@/lib/contact";
import { getContent } from "@/lib/content";
import { SERVICE_TITLE } from "@/lib/security";
import { breadcrumbJsonLd, courseJsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "CCTV and access control installation, equipment and training in Ibadan, Nigeria. Site survey, supply, install and handover, plus installer and operator courses.";
const PATH = "/services/cctv-surveillance";

export const metadata: Metadata = pageMetadata({
  path: "/services/cctv-surveillance",
  title: SERVICE_TITLE,
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "CCTV and access control at OKHub",
});

/**
 * CCTV and access control: training, purchase and installation.
 *
 * The copy is the "security" document: the admin's version from the build
 * snapshot, else SECURITY_CONTENT in lib/security.ts. Structured data is
 * written from that build-time copy; the sections below render inside
 * SecurityLive, which swaps in the admin's latest published copy after load.
 * SERVICE_TITLE is not editable and stays in lib/security.ts.
 *
 * Section order: hero with the gate-pass film, the three tracks as numbered
 * rows, #training, #purchase, #installation (with the products that sit on
 * the cameras), and the quote panel. Each track section opens with its
 * heading beside its points (components/services/SecurityLive.tsx).
 */
const security = getContent("security");

const sectionClass = "container-default section-shell scroll-mt-24";
const footnote = "mt-10 text-sm text-black/55 dark:text-white/55";

export default function CctvAccessControlPage() {
  return (
    <div className="pb-16">
      <JsonLd
        data={serviceJsonLd(SITE_URL, {
          name: SERVICE_TITLE,
          path: PATH,
          description: DESCRIPTION,
          serviceType: ["CCTV installation", "Access control installation", "Security equipment supply", "CCTV training"],
        })}
      />
      {security.data.COURSES.map((c) => (
        <JsonLd
          key={c.slug}
          data={courseJsonLd(SITE_URL, {
            name: `CCTV and access control ${c.title.toLowerCase()}`,
            description: `${c.audience} ${c.outcome}`,
            path: `${PATH}/#training`,
          })}
        />
      ))}
      <JsonLd
        data={breadcrumbJsonLd(SITE_URL, [
          { name: "Home", path: "" },
          { name: "Services", path: "/services" },
          { name: SERVICE_TITLE, path: PATH },
        ])}
      />

      <SecurityLive initial={security}>
        <PageHero
          eyebrow={SERVICE_TITLE}
          title="Cameras that record what matters. Doors that open for the right people."
          intro="We train the people who install and run CCTV and access control, supply the equipment, and install complete systems. Take one, or all three."
          actions={
            <>
              <a
                href={whatsappLink("Hello OKHub, I would like a quote for CCTV and access control.")}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp us
              </a>
              <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("CCTV and access control quote")}`} className="btn-secondary">
                <Mail className="h-4 w-4" /> Email us
              </a>
            </>
          }
          aside={
            <div className="mx-auto w-full max-w-md lg:max-w-none">
              <GatePassFrame label="Access control, on site" aspect="aspect-[4/5] lg:aspect-[540/640]" />
            </div>
          }
        />

        <section className="container-default pt-16" aria-label={`${SERVICE_TITLE}: what we offer`}>
          <TrackCards />
        </section>

        <section id="training" className={sectionClass}>
          <TrackIntro id="training" />
          <Courses />
          <p className={footnote}>Dates, length and fees are set per group. Tell us how many people and which course.</p>
        </section>

        <section id="purchase" className={sectionClass}>
          <TrackIntro id="purchase" />
          <Equipment />
          <p className={footnote}>
            No prices online: equipment prices follow the exchange rate, so every list is quoted on the day.
          </p>
        </section>

        <section id="installation" className={sectionClass}>
          <TrackIntro id="installation" />
          <InstallSteps />
          <Related />
        </section>

        <section className="container-default section-shell" aria-labelledby="quote-title">
          <QuotePanel />
        </section>
      </SecurityLive>
    </div>
  );
}
