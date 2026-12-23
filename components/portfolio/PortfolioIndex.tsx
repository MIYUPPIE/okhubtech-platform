"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import type { Loaded } from "@/lib/content";
import { useLiveContent } from "@/lib/content/live";
import { fillPortfolioTokens, hasBuildFiles } from "@/lib/portfolio";

import { portfolioHref } from "./links";
import ProjectCard from "./ProjectCard";

/**
 * /portfolio: every project, as cards.
 *
 * Section order: hero (with a plain grid of four project pictures), the
 * projects shown with their build files, the rest of the work, reels, call to
 * action.
 *
 * Rendered at build time from the "portfolio" and "portfolio-page" content,
 * so the exported HTML carries every card; once on screen it swaps in newer
 * published edits. A project added in the admin after the build links to the
 * quick view until the next build gives it a page.
 */
export default function PortfolioIndex({
  initial,
  page,
  builtSlugs,
  reels,
}: {
  initial: Loaded<"portfolio">;
  page: Loaded<"portfolio-page">;
  builtSlugs: readonly string[];
  /** The reels section, rendered on the server. */
  reels: ReactNode;
}) {
  const projects = useLiveContent(initial);
  const copy = useLiveContent(page);
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);

  const withFiles = projects.filter(hasBuildFiles);
  const rest = projects.filter((p) => !hasBuildFiles(p));
  const mosaic = projects.filter((p) => p.card.fit !== "contain").slice(0, 4);
  const { hero, cta } = copy;

  return (
    <div className="pb-8">
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        intro={<p>{hero.intro}</p>}
        actions={
          <>
            <Link href={hero.primary.href} className="btn-primary">
              {hero.primary.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href={hero.secondary.href} className="btn-secondary">
              {hero.secondary.label}
            </Link>
          </>
        }
        aside={
          <div className="grid grid-cols-2 gap-3" aria-hidden="true">
            {mosaic.map((p, i) => (
              <div key={p.slug} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-black/90">
                <Image src={p.card.src} alt="" fill sizes="(max-width: 1024px) 50vw, 20vw" className="object-cover" priority={i < 2} />
              </div>
            ))}
          </div>
        }
      >
        <p className="mt-8 text-base text-black/65 dark:text-white/65">{fillPortfolioTokens(hero.counts, projects)}</p>
      </PageHero>

      {withFiles.length > 0 && (
        <section className="container-default section-shell" aria-labelledby="build-files">
          <SectionHeader id="build-files" eyebrow={copy.buildFiles.eyebrow} title={copy.buildFiles.title} intro={copy.buildFiles.intro} />
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {withFiles.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} href={portfolioHref(p.slug, built)} labels={copy.caseStudy} large />
              </li>
            ))}
          </ul>
        </section>
      )}

      {rest.length > 0 && (
        <section className="container-default pb-24" aria-labelledby="more-projects">
          <SectionHeader id="more-projects" eyebrow={copy.more.eyebrow} title={copy.more.title} />
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} href={portfolioHref(p.slug, built)} labels={copy.caseStudy} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {reels}

      <CtaPanel
        title={cta.title}
        body={cta.body}
        actions={
          <>
            <Link href={cta.primary.href} className="btn-primary">
              {cta.primary.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href={cta.secondary.href} className="btn-secondary">
              {cta.secondary.label}
            </Link>
          </>
        }
      />
    </div>
  );
}
