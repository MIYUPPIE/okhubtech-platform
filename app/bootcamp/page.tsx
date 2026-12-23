import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Cpu, Radar, Youtube, Zap, type LucideIcon } from "lucide-react";

import BootcampBuilds from "@/components/bootcamp/BootcampBuilds";
import BootcampHeroReel from "@/components/bootcamp/BootcampHeroReel";
import LeadButton from "@/components/leads/LeadButton";
import MediaFrame from "@/components/media/MediaFrame";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { YOUTUBE_CHANNEL, YOUTUBE_HANDLE } from "@/lib/bootcamp";
import type { BootcampLoopStep } from "@/lib/bootcamp-page";
import { getContent } from "@/lib/content";
import { BOOTCAMP_CLIPS } from "@/lib/media";
import { bootcampFacts } from "@/lib/programme-facts";
import { pageMetadata } from "@/lib/seo";
import { fillDeep } from "@/lib/tokens";

/**
 * The page's copy is the "bootcamp" document (admin: Site content > Bootcamp
 * page), pulled at build time when it passes scripts/verify-programmes.mjs, else
 * lib/bootcamp-page.ts. Counts in it are {tokens} filled from the builds the
 * page was built with.
 */
const projects = getContent("bootcamp-projects");
const page = getContent("bootcamp").data;
const copy = fillDeep(page, bootcampFacts({ cohortName: page.cohort.name, projects: projects.data }));

export const metadata: Metadata = pageMetadata({
  path: "/bootcamp",
  title: copy.cohort.name,
  description: copy.seo.description,
  ogSlug: "bootcamp",
  ogAlt: "Students building a robotics project in the OKHub 4IR Bootcamp",
});

/** Sensing, decisions and actuation: the loop every build runs. Icons are stored by name. */
const LOOP_ICONS: Readonly<Record<BootcampLoopStep["icon"], LucideIcon>> = { radar: Radar, cpu: Cpu, zap: Zap };
const LOOP = copy.builds.loop.map((step) => ({ icon: LOOP_ICONS[step.icon] ?? Cpu, label: step.label }));

/** The cohort flyer: it carries text, so it waits for a click instead of looping. */
const FLYER = BOOTCAMP_CLIPS.find((c) => c.asset.id === "robotics-training-cohort") ?? BOOTCAMP_CLIPS[0];

/**
 * The 4IR Bootcamp.
 *
 * Projects come from the content API (editable in the admin panel) with
 * lib/bootcamp.ts as the fallback: the build-time copy is baked into the
 * HTML and BootcampBuilds swaps in a newer published version in the browser.
 * Footage and captions come from lib/media.ts.
 */
export default function BootcampPage() {
  return (
    <div className="pb-8">
      <PageHero
        eyebrow={copy.cohort.status}
        title={copy.cohort.name}
        intro={copy.hero.intro}
        actions={
          <>
            <LeadButton kind="bootcamp_application" prefill={{ cohort: copy.cohort.name }} className="btn-primary">
              Join the next cohort <ArrowRight className="h-4 w-4" />
            </LeadButton>
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
              <Youtube className="h-4 w-4" /> Watch on YouTube
            </a>
          </>
        }
        aside={<BootcampHeroReel name={copy.cohort.name} />}
      />

      {/* ------------------------------------------------------------ builds */}
      <section className="container-default section-shell" aria-labelledby="builds">
        <SectionHeader
          id="builds"
          eyebrow={copy.builds.eyebrow}
          title={copy.builds.title}
          intro={copy.builds.intro}
          action={
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="The loop every build runs">
              {LOOP.map(({ icon: Icon, label }, i) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/75 dark:border-white/10 dark:text-white/75">
                    <Icon className="h-4 w-4 text-black/60 dark:text-white/60" aria-hidden />
                    {label}
                  </span>
                  {i < LOOP.length - 1 && <ArrowRight className="h-4 w-4 text-black/30 dark:text-white/30" aria-hidden />}
                </li>
              ))}
            </ol>
          }
        />
        <BootcampBuilds initial={projects} />
      </section>

      {/* ------------------------------------------------- follow and compete */}
      <section className="container-default pb-4" aria-label="Follow the cohort">
        <div className="grid gap-6 lg:grid-cols-12">
          {FLYER !== undefined && (
            <div className="lg:col-span-5">
              <MediaFrame
                item={FLYER}
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="rounded-xl bg-black/90"
              />
            </div>
          )}

          <div className="grid gap-6 lg:col-span-7">
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
              <SpotlightCard className="flex h-full flex-col justify-between gap-8 p-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.follow.eyebrow}</p>
                  <p className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
                    {copy.follow.title}
                  </p>
                  <p className="mt-2 text-base text-black/65 dark:text-white/65">{YOUTUBE_HANDLE}</p>
                </div>
                <span className="inline-flex items-center gap-2 self-start text-base font-medium text-[#0e0e0e] underline-offset-4 group-hover:underline dark:text-white">
                  <Youtube className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden />
                  {copy.follow.linkLabel}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </SpotlightCard>
            </a>
          </div>
        </div>
      </section>

      <CtaPanel
        title={copy.cta.title}
        actions={
          <>
            <LeadButton kind="bootcamp_application" prefill={{ cohort: copy.cohort.name }} className="btn-primary">
              Join the next cohort <ArrowRight className="h-4 w-4" />
            </LeadButton>
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
              <Youtube className="h-4 w-4" /> Watch on YouTube
            </a>
          </>
        }
      />
    </div>
  );
}
