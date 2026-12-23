import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Cpu, Radar, Youtube, Zap } from "lucide-react";

import BootcampBuilds from "@/components/bootcamp/BootcampBuilds";
import BootcampHeroReel from "@/components/bootcamp/BootcampHeroReel";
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
            <Link href="/contact" className="btn-primary">
              Join the next cohort <ArrowRight className="h-4 w-4" />
            </Link>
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
            <ol className="flex flex-wrap items-center gap-2" aria-label="The loop every build runs">
              {LOOP.map(({ icon: Icon, label }, i) => (
                <li key={label} className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-sm text-black/75 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-white/75">
                    <Icon className="h-4 w-4 text-gold-ink" aria-hidden />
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
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          {FLYER !== undefined && (
            <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-lg">
              <MediaFrame
                item={FLYER}
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="h-full rounded-[calc(1.6rem-1.5px)] bg-black/90"
              />
            </div>
          )}

          <div className="grid gap-5">
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="group block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
              <SpotlightCard className="flex h-full flex-col justify-between gap-6 p-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Follow the builds</p>
                  <p className="mt-3 font-display text-2xl font-semibold text-black dark:text-white">
                    Cohort work goes up on YouTube.
                  </p>
                  <p className="mt-2 text-black/60 dark:text-white/60">{YOUTUBE_HANDLE}</p>
                </div>
                <span className="inline-flex items-center gap-2 self-start rounded-full border border-black/15 px-5 py-2.5 text-sm text-black transition group-hover:border-black/40 dark:border-white/15 dark:text-white dark:group-hover:border-white/40">
                  <Youtube className="h-4 w-4 text-gold-ink" aria-hidden />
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
            <Link href="/contact" className="btn-primary">
              Join the next cohort <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
              <Youtube className="h-4 w-4" /> Watch on YouTube
            </a>
          </>
        }
      />
    </div>
  );
}
