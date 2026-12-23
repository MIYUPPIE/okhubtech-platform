import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";

import LeadButton from "@/components/leads/LeadButton";
import ProjectArtifacts from "@/components/ProjectArtifacts";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import { relatedProjects, type PortfolioItem, type PortfolioPageContent } from "@/lib/portfolio";

import { portfolioHref } from "./links";
import { artifactItem } from "./media";
import ProjectCard from "./ProjectCard";

export type CaseStudyProps = {
  /** The project, from the "portfolio" content (lib/portfolio.ts). */
  readonly project: PortfolioItem;
  /** Every project, for the "More work" row. */
  readonly all: readonly PortfolioItem[];
  /** The labels every case study shares, from "portfolio-page". */
  readonly copy: PortfolioPageContent["caseStudy"];
  /** Slugs that have their own static page; the rest open in the quick view. */
  readonly built: ReadonlySet<string>;
};

/**
 * The one layout behind every /portfolio/<slug> page.
 *
 * Section order: breadcrumb, hero (title, opening paragraph, the project
 * picture, plain), the build (features as numbered rows beside the
 * at-a-glance specs as a hairline definition list), project impact, build
 * files, more work, call to action. Industrial clarity:
 * docs/design/industrial-clarity.md.
 *
 * Every word comes from the portfolio content; this file only decides how
 * it looks. Static and theme-safe: no section paints its own dark ground except
 * the letterbox directly behind a photo.
 */
export default function CaseStudy({ project, all, copy, built }: CaseStudyProps) {
  const { slug, eyebrow, title, image, specs, features, impact } = project;
  const featuresTitle = project.featuresTitle ?? copy.featuresTitle;
  const contain = image.fit === "contain";
  const artifacts =
    project.artifacts && project.artifacts.length > 0
      ? {
          heading: project.artifactsHeading ?? copy.buildFilesBadge,
          ...(project.artifactsNote !== undefined ? { note: project.artifactsNote } : {}),
          items: project.artifacts.map(artifactItem),
        }
      : undefined;

  return (
    <div className="pb-8">
      <nav aria-label="Breadcrumb" className="container-default pt-6">
        <Link
          href="/portfolio"
          className="inline-flex min-h-11 items-center gap-1.5 text-base text-black/65 transition-colors hover:text-[#0e0e0e] dark:text-white/65 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {copy.back}
        </Link>
      </nav>

      <PageHero
        eyebrow={eyebrow ?? project.tags.join(" · ")}
        title={title}
        intro={<p>{project.intro}</p>}
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              {copy.discuss} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/portfolio" className="btn-secondary">
              {copy.seeAll}
            </Link>
          </>
        }
        aside={
          <figure
            className={`relative aspect-[4/3] overflow-hidden rounded-lg ${
              contain ? "border border-[#d6d6d1] bg-white dark:border-white/10" : "bg-[#0e0e0e]"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className={contain ? "object-contain p-6" : "object-cover"}
            />
          </figure>
        }
      >
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Built with">
          {project.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/70 dark:border-white/10 dark:text-white/70"
            >
              {tag}
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="container-default section-shell" aria-labelledby="the-build">
        <SectionHeader id="the-build" eyebrow={copy.buildEyebrow} title={featuresTitle} />
        <div className="mt-12 grid gap-x-6 gap-y-14 lg:grid-cols-12">
          <ol className={`border-b border-[#d6d6d1] dark:border-white/10 ${specs?.length ? "lg:col-span-7" : "lg:col-span-10"}`}>
            {features.map((feature, i) => (
              <li
                key={i}
                className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 border-t border-[#d6d6d1] py-7 sm:grid-cols-[4rem_1fr] dark:border-white/10"
              >
                <span className="text-sm text-black/50 dark:text-white/50" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-lg text-[#0e0e0e] dark:text-white">{feature}</p>
              </li>
            ))}
          </ol>

          {specs !== undefined && specs.length > 0 && (
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.glance}</p>
              <dl className="mt-4 border-b border-[#d6d6d1] dark:border-white/10">
                {specs.map((spec) => (
                  <div key={spec.label} className="border-t border-[#d6d6d1] py-5 dark:border-white/10">
                    <dt className="text-sm text-black/55 dark:text-white/55">{spec.label}</dt>
                    <dd className="mt-1 font-display text-xl font-semibold tracking-[-0.01em] text-[#0e0e0e] dark:text-white">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </section>

      {impact !== undefined && (
        <section className="container-default pb-24" aria-labelledby="impact">
          <div className="grid gap-x-6 gap-y-6 border-t border-[#d6d6d1] pt-14 lg:grid-cols-12 dark:border-white/10">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.impactEyebrow}</p>
              <h2
                id="impact"
                className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
              >
                {copy.impactTitle}
              </h2>
            </div>
            <p className="text-xl leading-relaxed text-black/75 lg:col-span-8 dark:text-white/75">{impact}</p>
          </div>
        </section>
      )}

      {artifacts && (
        <div className="container-default pb-24">
          <ProjectArtifacts {...artifacts} />
        </div>
      )}

      <section className="container-default pb-4 pt-8" aria-labelledby="more-work">
        <SectionHeader
          id="more-work"
          eyebrow={copy.moreEyebrow}
          title={copy.moreTitle}
          action={
            <Link href="/portfolio" className="btn-secondary">
              {copy.moreButton}
            </Link>
          }
        />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {relatedProjects(all, slug).map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} href={portfolioHref(p.slug, built)} labels={copy} />
            </li>
          ))}
        </ul>
      </section>

      <CtaPanel
        title="Need something like this built?"
        body="Tell us what it has to do and where it has to run."
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              Start a conversation <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <LeadButton
              kind="project_enquiry"
              prefill={{ project: slug }}
              titles={{ [slug]: title }}
              opener={`Hi OKHub, I saw the ${title} project and would like to talk about a build.`}
              className="btn-secondary"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
            </LeadButton>
          </>
        }
      />
    </div>
  );
}
