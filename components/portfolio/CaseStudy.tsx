import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";

import ProjectArtifacts from "@/components/ProjectArtifacts";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { whatsappLink } from "@/lib/contact";
import type { Captioned } from "@/lib/media";
import type { ImageAsset } from "@/lib/media.generated";
import type { PortfolioSlug } from "@/lib/site";

import ProjectCard from "./ProjectCard";
import { projectBySlug, relatedProjects } from "./projects";

export type CaseStudyProps = {
  readonly slug: PortfolioSlug;
  /** Short sector line above the title. Defaults to the project's tags. */
  readonly eyebrow?: string;
  readonly title: string;
  /** The page's opening paragraph. */
  readonly summary: ReactNode;
  readonly image: { readonly src: string; readonly alt: string; readonly fit?: "cover" | "contain" };
  /** Hard facts about the build: controller, sensors, languages. */
  readonly specs?: readonly { readonly label: string; readonly value: string }[];
  /** What the system does or how it was built, one line each. */
  readonly features: readonly ReactNode[];
  readonly featuresTitle?: string;
  /** The "Project impact" paragraph, where the page has one. */
  readonly impact?: string;
  /** Schematics, flowcharts and CAD from the build. */
  readonly artifacts?: { readonly heading: string; readonly note?: string; readonly items: readonly Captioned<ImageAsset>[] };
};

/**
 * The one layout behind all twelve /portfolio/<slug> pages.
 *
 * Section order: breadcrumb, hero (title, opening paragraph, the project
 * picture in a moving-border frame), the build (features beside the at-a-glance
 * specs), project impact, build files, more work, call to action.
 *
 * Each page passes the content it already had; this file only decides how it
 * looks. Static and theme-safe: no section paints its own dark ground except
 * the letterbox directly behind a photo.
 */
export default function CaseStudy({
  slug,
  eyebrow,
  title,
  summary,
  image,
  specs,
  features,
  featuresTitle = "How it works",
  impact,
  artifacts,
}: CaseStudyProps) {
  const project = projectBySlug(slug);
  const contain = (image.fit ?? project.fit) === "contain";

  return (
    <div className="pb-8">
      <nav aria-label="Breadcrumb" className="container-default pt-8">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-1.5 text-sm text-black/60 transition hover:text-black dark:text-white/60 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All projects
        </Link>
      </nav>

      <PageHero
        eyebrow={eyebrow ?? project.tags.join(" · ")}
        title={title}
        intro={<p>{summary}</p>}
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              Discuss a similar build <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/portfolio" className="btn-secondary">
              See all projects
            </Link>
          </>
        }
        aside={
          <figure className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
            <div
              className={`relative aspect-[4/3] overflow-hidden rounded-[calc(1.6rem-1.5px)] ${contain ? "bg-white" : "bg-black/90"}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className={contain ? "object-contain p-6" : "object-cover"}
              />
            </div>
          </figure>
        }
      >
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Built with">
          {project.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-black/10 bg-white/70 px-3 py-1 text-xs text-black/70 dark:border-white/10 dark:bg-white/5 dark:text-white/70"
            >
              {tag}
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="container-default section-shell" aria-labelledby="the-build">
        <SectionHeader id="the-build" eyebrow="The build" title={featuresTitle} />
        <div className={`mt-10 grid gap-5 ${specs ? "lg:grid-cols-[1.25fr_0.75fr]" : ""}`}>
          <ol className={`grid gap-4 ${specs ? "" : "md:grid-cols-2"}`}>
            {features.map((feature, i) => (
              <li key={i}>
                <SpotlightCard className="flex h-full items-start gap-4">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-primary text-sm font-bold text-black"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <p className="pt-1 text-black/80 dark:text-white/80">{feature}</p>
                </SpotlightCard>
              </li>
            ))}
          </ol>

          {specs && (
            <div className="moving-border h-fit rounded-3xl p-[1.5px]">
              <div className="rounded-[calc(1.5rem-1.5px)] bg-white p-6 dark:bg-[#0b0b0b]">
                <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">At a glance</p>
                <dl className="mt-4 divide-y divide-black/10 dark:divide-white/10">
                  {specs.map((spec) => (
                    <div key={spec.label} className="py-4 first:pt-2 last:pb-0">
                      <dt className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">{spec.label}</dt>
                      <dd className="mt-1 font-display text-lg text-black dark:text-white">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </div>
      </section>

      {impact !== undefined && (
        <section className="container-default pb-16" aria-labelledby="impact">
          <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-white p-8 shadow-sm sm:p-10 dark:border-white/10 dark:bg-white/5">
            <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative grid gap-6 md:grid-cols-[0.4fr_0.6fr] md:items-start">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Result</p>
                <h2 id="impact" className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-black dark:text-white">
                  Project impact
                </h2>
              </div>
              <p className="text-lg leading-8 text-black/75 dark:text-white/75">{impact}</p>
            </div>
          </div>
        </section>
      )}

      {artifacts && (
        <div className="container-default pb-16">
          <ProjectArtifacts {...artifacts} />
        </div>
      )}

      <section className="container-default pb-4 pt-8" aria-labelledby="more-work">
        <SectionHeader
          id="more-work"
          eyebrow="Portfolio"
          title="More work"
          action={
            <Link href="/portfolio" className="btn-secondary">
              All projects
            </Link>
          }
        />
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {relatedProjects(slug).map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} />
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
            <a
              href={whatsappLink(`Hi OKHub, I saw the ${title} project and would like to talk about a build.`)}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
            </a>
          </>
        }
      />
    </div>
  );
}
