import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getContent } from "@/lib/content";
import { studioFacts } from "@/lib/programme-facts";
import { pageMetadata } from "@/lib/seo";
import { fillDeep } from "@/lib/tokens";

import HeroSection from "@/components/HeroSection";
import BuildLogSection from "@/components/BuildLogSection";
import ShowreelSection from "@/components/ShowreelSection";
import TrainingLevelsSection from "@/components/TrainingLevelsSection";
import BootcampSection from "@/components/BootcampSection";
import ServicesSection from "@/components/ServicesSection";
import StudioNumbers from "@/components/studio/StudioNumbers";
import ContactSection from "@/components/ContactSection";
import CtaPanel from "@/components/site/CtaPanel";

/**
 * Every word on the page is the "studio" document (admin: Site content >
 * Studio page), pulled at build time when it passes scripts/verify-programmes.mjs,
 * else lib/studio.ts. Figures are counted here from the content the site was
 * built with (lib/programme-facts.ts); the document only picks what to count.
 */
const bootcampProjects = getContent("bootcamp-projects");
const cohort = getContent("bootcamp").data.cohort;
const cohortName = cohort.name;
const { facts, counts } = studioFacts({
  cohort,
  projects: bootcampProjects.data,
  kits: getContent("kits").data,
  products: getContent("products").data,
  portfolio: getContent("portfolio").data,
});
const copy = fillDeep(getContent("studio").data, facts);

export const metadata: Metadata = pageMetadata({
  path: "/studio",
  title: copy.seo.title,
  description: copy.seo.description,
  ogSlug: "studio",
  ogAlt: "The OKHub robotics and training floor",
});

/**
 * The page this used to be the home page.
 *
 * It is a good page - real footage of a real class, photographs of things that
 * work, the current cohort, the services - and it lost one thing on the way
 * here: the numbers. "500+ trained" and the impact strip had no source; the
 * figures now are counts of what is on the site. It was the *only* thing the
 * front door said, which made a company that also ships data systems,
 * products and services look like a robotics school. The front door is now
 * the office; this is the robotics and training floor, in full, at its own
 * address.
 *
 * Order: film first (hero, showreel, the floor by level), then what leaves
 * the bench, the cohort, the numbers, the services, and a way to get in touch.
 * scripts/verify-home.mjs checks every section that left the home page is
 * here; scripts/verify-studio.mjs checks every class clip made it into the
 * export.
 *
 * The cohort list comes from the content API (getContent, with lib/bootcamp.ts
 * as the fallback) and stays in step with the admin panel once on screen.
 *
 * One thing did not come along: the reels strip. It runs on /portfolio and now
 * on the home page, and a third copy of the same three Instagram players would
 * be three more third-party iframes for nothing.
 */
export default function StudioPage() {
  return (
    <div className="pb-8">
      <HeroSection copy={copy.hero} counts={counts} />
      <ShowreelSection copy={copy.showreel} />
      <TrainingLevelsSection copy={copy.levels} />
      <BuildLogSection copy={copy.buildLog} />
      <BootcampSection initial={bootcampProjects} name={cohortName} copy={copy.bootcamp} />
      <StudioNumbers copy={copy.numbers} counts={counts} />
      <ServicesSection copy={copy.services} />
      <ContactSection />

      <CtaPanel
        title={copy.cta.title}
        actions={
          <>
            <Link href={copy.cta.primary.href} className="btn-primary">
              {copy.cta.primary.label} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={copy.cta.secondary.href} className="btn-secondary">
              {copy.cta.secondary.label}
            </Link>
          </>
        }
      />
    </div>
  );
}
