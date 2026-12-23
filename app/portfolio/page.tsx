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
 * Section order: hero (with a mosaic of four project pictures), the projects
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
          <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl" aria-hidden="true">
            <div className="grid grid-cols-2 gap-1.5 rounded-[calc(1.6rem-1.5px)] bg-white p-1.5 dark:bg-[#0b0b0b]">
              {mosaic.map((p, i) => (
                <div
                  key={p.slug}
                  className="relative aspect-[4/3] overflow-hidden rounded-[1.1rem] bg-black/90"
                >
                  <Image src={p.image} alt="" fill sizes="(max-width: 1024px) 50vw, 22vw" className="object-cover" priority={i < 2} />
                </div>
              ))}
            </div>
          </div>
        }
      >
        <p className="mt-8 text-sm text-black/60 dark:text-white/60">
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
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {withFiles.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} large />
            </li>
          ))}
        </ul>
      </section>

      <section className="container-default pb-16" aria-labelledby="more-projects">
        <SectionHeader id="more-projects" eyebrow="Portfolio" title="More projects" />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
