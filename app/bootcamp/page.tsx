import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Cpu, Radar, Youtube, Zap } from "lucide-react";

import BootcampBuilds from "@/components/bootcamp/BootcampBuilds";
import BootcampHeroReel from "@/components/bootcamp/BootcampHeroReel";
import LeadButton from "@/components/leads/LeadButton";
import MediaFrame from "@/components/media/MediaFrame";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { BOOTCAMP_NAME, YOUTUBE_CHANNEL, YOUTUBE_HANDLE } from "@/lib/bootcamp";
import { getContent } from "@/lib/content";
import { BOOTCAMP_CLIPS } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/bootcamp",
  title: BOOTCAMP_NAME,
  description:
    "Robotics and AI training in Ibadan. The OKHub 4IR Bootcamp cohort builds six working systems, from a self-driving robot car to a smart water pump.",
  ogSlug: "bootcamp",
  ogAlt: "Students building a robotics project in the OKHub 4IR Bootcamp",
});

/** Sensing, decisions and actuation: the loop every build runs. */
const LOOP = [
  { icon: Radar, label: "Sensing" },
  { icon: Cpu, label: "Decisions" },
  { icon: Zap, label: "Actuation" },
] as const;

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
  const projects = getContent("bootcamp-projects");

  return (
    <div className="pb-8">
      <PageHero
        eyebrow="Running now"
        title={BOOTCAMP_NAME}
        intro="Six builds. Every one of them a working system by the end, not a slide about one."
        actions={
          <>
            <LeadButton kind="bootcamp_application" prefill={{ cohort: "Next cohort" }} className="btn-primary">
              Join the next cohort <ArrowRight className="h-4 w-4" />
            </LeadButton>
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
              <Youtube className="h-4 w-4" /> Watch on YouTube
            </a>
          </>
        }
        aside={<BootcampHeroReel />}
      />

      {/* ------------------------------------------------------------ builds */}
      <section className="container-default section-shell" aria-labelledby="builds">
        <SectionHeader
          id="builds"
          eyebrow="What this cohort builds"
          title="Six systems, start to finish."
          intro="Sensing, decisions and actuation: the same loop, six different problems."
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
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Follow the builds</p>
                  <p className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
                    Cohort work goes up on YouTube.
                  </p>
                  <p className="mt-2 text-base text-black/65 dark:text-white/65">{YOUTUBE_HANDLE}</p>
                </div>
                <span className="inline-flex items-center gap-2 self-start text-base font-medium text-[#0e0e0e] underline-offset-4 group-hover:underline dark:text-white">
                  <Youtube className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden />
                  Open the channel
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </SpotlightCard>
            </a>
          </div>
        </div>
      </section>

      <CtaPanel
        title="Join the next cohort."
        actions={
          <>
            <LeadButton kind="bootcamp_application" prefill={{ cohort: "Next cohort" }} className="btn-primary">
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
