"use client";

import Link from "next/link";
import { ArrowRight, Cpu, FileText, FlaskConical, GraduationCap, Wrench, type LucideIcon } from "lucide-react";

import { VideoLoop } from "@/components/media/VideoLoop";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import { LAB_KINDS, type LabItem, type LabKind } from "@/lib/lab";
import { WORKBENCH_LOOP } from "@/lib/media";

/**
 * Everything on /lab below the site header, driven by the content API.
 *
 * The page hands in the build-time copy (getContent("lab")), so the exported
 * HTML carries every item and anchor. Once on screen, useLiveContent swaps in
 * the admin panel's published version if it changed and passes the contract.
 * The hero's section index is rendered from the same live list, so its counts
 * never disagree with the sections underneath.
 *
 * Section titles and intros stay in lib/lab.ts (LAB_KINDS): they are page
 * structure, not editable content.
 */

const KIND_ICONS: Record<LabKind, LucideIcon> = {
  research: FlaskConical,
  paper: FileText,
  prototype: Cpu,
  tool: Wrench,
  teaching: GraduationCap,
};

export default function LabView({ initial }: { initial: Loaded<"lab"> }) {
  const lab = useLiveContent(initial);
  const groups = LAB_KINDS.map((k) => ({ ...k, items: lab.filter((i) => i.kind === k.kind) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <>
      <PageHero
        eyebrow="Lab"
        title="Research, prototypes and the tools behind our work."
        intro={
          <p>
            Not everything we build is for sale. This is the rest of it: the questions we are researching, the
            prototypes that prove one idea at a time, and the tools and guides we use every week. Each one says plainly
            how far it has got.
          </p>
        }
        aside={<LabIndex groups={groups} />}
      />

      {groups.map((g, gi) => {
        const Icon = KIND_ICONS[g.kind];
        return (
          <section key={g.kind} id={g.kind} className="container-default section-shell scroll-mt-24" aria-labelledby={`${g.kind}-title`}>
            <SectionHeader
              id={`${g.kind}-title`}
              eyebrow={`${String(gi + 1).padStart(2, "0")} / ${g.title}`}
              title={
                <span className="inline-flex items-center gap-3">
                  <Icon className="h-6 w-6 text-black/60 dark:text-white/60" aria-hidden />
                  {g.title}
                </span>
              }
              intro={g.intro}
            />
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {g.items.map((item, i) => (
                <LabCard key={item.slug} item={item} wide={g.items.length % 2 === 1 && i === 0} />
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

/** The hero's right half: bench footage above a plain index of the sections below. */
function LabIndex({ groups }: { groups: readonly { kind: LabKind; title: string; items: readonly LabItem[] }[] }) {
  return (
    <div>
      <figure>
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black/90">
          <VideoLoop item={WORKBENCH_LOOP} fill />
        </div>
        <figcaption className="mt-2 text-sm font-semibold text-black/75 dark:text-white/75">On the bench</figcaption>
      </figure>

      <nav aria-label="Lab sections" className="mt-6">
        <ul className="border-b border-[#d6d6d1] dark:border-white/10">
          {groups.map((g, gi) => (
            <li key={g.kind}>
              <a
                href={`#${g.kind}`}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 border-t border-[#d6d6d1] py-3.5 text-base text-[#0e0e0e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-white/10 dark:text-white"
              >
                <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{String(gi + 1).padStart(2, "0")}</span>
                <span className="font-medium underline-offset-4 group-hover:underline">{g.title}</span>
                <span className="flex items-center gap-2 text-sm tabular-nums text-black/55 dark:text-white/55">
                  {g.items.length}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function LabCard({ item, wide }: { item: LabItem; wide: boolean }) {
  return (
    <li id={item.slug} className={`scroll-mt-28 ${wide ? "md:col-span-2" : ""}`}>
      <SpotlightCard className="flex h-full flex-col">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{item.status}</p>
        <h3 className="mt-3 font-display text-2xl font-semibold leading-snug tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
          {item.title}
        </h3>
        {item.authors !== undefined && (
          <p className="mt-1 text-sm text-black/55 dark:text-white/55">{item.authors.join(", ")}</p>
        )}
        <p className="mt-3 text-lg font-medium text-black/80 dark:text-white/80">{item.tagline}</p>

        <div className={`mt-4 ${wide ? "grid gap-6 md:grid-cols-[1.1fr_1fr] md:gap-10" : ""}`}>
          <p className="text-base leading-7 text-black/70 dark:text-white/70">{item.summary}</p>
          <ul
            className={`space-y-2.5 ${
              wide ? "border-[#d6d6d1] md:border-l md:pl-8 dark:border-white/10" : "mt-5"
            }`}
          >
            {item.points.map((point) => (
              <li key={point} className="flex gap-3 text-base text-black/70 dark:text-white/70">
                <span className="mt-[0.7em] h-px w-3 shrink-0 bg-black/40 dark:bg-white/40" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto pt-7">
          <ul className="flex flex-wrap gap-2" aria-label="Built with">
            {item.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/65 dark:border-white/10 dark:text-white/65"
              >
                {tech}
              </li>
            ))}
          </ul>
          {item.links.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#d6d6d1] pt-5 dark:border-white/10">
              {item.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group inline-flex items-center gap-1.5 text-base font-medium text-[#0e0e0e] underline-offset-4 hover:underline dark:text-white"
                >
                  {link.label}{" "}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                </Link>
              ))}
            </div>
          )}
        </div>
      </SpotlightCard>
    </li>
  );
}
