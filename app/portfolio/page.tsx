import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import ProjectCard from "@/components/portfolio/ProjectCard";
import { PORTFOLIO_PROJECTS } from "@/components/portfolio/projects";
import ReelsSection from "@/components/ReelsSection";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";

/**
 * /portfolio: every project page, as cards.
 *
 * Section order: hero (with a plain grid of four project pictures), the projects
 * shown with their build files, the rest of the work, reels, call to action.
 *
 * Static markup. This page used to fetch /api/portfolio in a useEffect, so the
 * exported HTML held "Loading portfolio..." and no projects at all: nothing for
 * a crawler, and a blank grid without JavaScript. The cards now render at
 * build time from components/portfolio/projects.ts. Metadata lives in
 * layout.tsx.
 */

const withFiles = PORTFOLIO_PROJECTS.filter((p) => p.buildFiles);
const rest = PORTFOLIO_PROJECTS.filter((p) => !p.buildFiles);
const mosaic = PORTFOLIO_PROJECTS.filter((p) => p.fit === "cover").slice(0, 4);

export default function PortfolioPage() {
  return (
    <div className="pb-8">
      <PageHero
        eyebrow="Portfolio"
        title="Our Portfolio"
        intro={
          <p>
            Systems OKHub has shipped: a serving robot, hydroponics automation, a patient vitals monitor, agriculture,
            fraud detection, campus automation and more.
          </p>
        }
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              Discuss a project <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/products" className="btn-secondary">
              See the products
            </Link>
          </>
        }
        aside={
          <div className="grid grid-cols-2 gap-3" aria-hidden="true">
            {mosaic.map((p, i) => (
              <div key={p.slug} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-black/90">
                <Image src={p.image} alt="" fill sizes="(max-width: 1024px) 50vw, 20vw" className="object-cover" priority={i < 2} />
              </div>
            ))}
          </div>
        }
      >
        <p className="mt-8 text-base text-black/65 dark:text-white/65">
          {PORTFOLIO_PROJECTS.length} projects, {withFiles.length} with the schematics, flowcharts and CAD from the build.
        </p>
      </PageHero>

      <section className="container-default section-shell" aria-labelledby="build-files">
        <SectionHeader
          id="build-files"
          eyebrow="Shown in full"
          title="With the build files"
          intro="Schematics, flowcharts and CAD from the build, on each page."
        />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {withFiles.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} large />
            </li>
          ))}
        </ul>
      </section>

      <section className="container-default pb-24" aria-labelledby="more-projects">
        <SectionHeader id="more-projects" eyebrow="Portfolio" title="More projects" />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      </section>

      <ReelsSection />

      <CtaPanel
        title="Have something that needs building?"
        body="Tell us what it has to do and where it has to run."
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              Start a conversation <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/services" className="btn-secondary">
              See what we do
            </Link>
          </>
        }
      />
    </div>
  );
}
