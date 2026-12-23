import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

import HeroSection from "@/components/HeroSection";
import BuildLogSection from "@/components/BuildLogSection";
import ShowreelSection from "@/components/ShowreelSection";
import TrainingLevelsSection from "@/components/TrainingLevelsSection";
import BootcampSection from "@/components/BootcampSection";
import ServicesSection from "@/components/ServicesSection";
import ImpactSection from "@/components/ImpactSection";
import ContactSection from "@/components/ContactSection";
import CtaPanel from "@/components/site/CtaPanel";

export const metadata: Metadata = pageMetadata({
  path: "/studio",
  title: "The Studio",
  description:
    "The robotics and training floor at OKHub, Ibadan: the build log, the showreel, the current bootcamp cohort and the services that come out of the bench.",
  ogSlug: "studio",
  ogAlt: "The OKHub robotics and training floor",
});

/**
 * The page this used to be the home page.
 *
 * It is a good page - real footage of a real class, photographs of things that
 * work, the current cohort, the numbers - and none of it changed on the way
 * here. What changed is that it was the *only* thing the front door said,
 * which made a company that also ships data systems, products and services
 * look like a robotics school. The front door is now the office; this is the
 * robotics and training floor, in full, at its own address.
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
  const bootcampProjects = getContent("bootcamp-projects");

  return (
    <div className="pb-8">
      <HeroSection />
      <ShowreelSection />
      <TrainingLevelsSection />
      <BuildLogSection />
      <BootcampSection initial={bootcampProjects} />
      <ImpactSection />
      <ServicesSection />
      <ContactSection />

      <CtaPanel
        title="Start something."
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              Talk to us <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/services" className="btn-secondary">
              See services
            </Link>
          </>
        }
      />
    </div>
  );
}
