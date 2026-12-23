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
                  <span className="grid h-11 w-11 place-items-center rounded-2xl border border-black/10 bg-white text-gold-ink shadow-sm dark:border-white/10 dark:bg-white/5">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  {g.title}
                </span>
              }
              intro={g.intro}
            />
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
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

/** The hero's right half: bench footage behind an index of the sections below. */
function LabIndex({ groups }: { groups: readonly { kind: LabKind; title: string; items: readonly LabItem[] }[] }) {
  return (
    <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
      <div className="relative min-h-[26rem] overflow-hidden rounded-[calc(1.6rem-1.5px)] bg-black/90">
        <VideoLoop item={WORKBENCH_LOOP} fill />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" aria-hidden="true" />

        <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden="true" />
          On the bench
        </span>

        <nav aria-label="Lab sections" className="absolute inset-x-3 bottom-3">
          <ul className="grid gap-1.5">
            {groups.map((g) => {
              const Icon = KIND_ICONS[g.kind];
              return (
                <li key={g.kind}>
                  <a
                    href={`#${g.kind}`}
                    className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-black/45 px-4 py-2.5 text-sm text-white/90 backdrop-blur transition hover:border-white/30 hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#f7b801]" aria-hidden />
                    <span className="flex-1 font-medium">{g.title}</span>
                    <span className="grid h-6 min-w-6 place-items-center rounded-full bg-gold-primary px-1.5 text-[11px] font-bold tabular-nums text-black">
                      {g.items.length}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/50 transition group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}

function LabCard({ item, wide }: { item: LabItem; wide: boolean }) {
  return (
    <li id={item.slug} className={`scroll-mt-28 ${wide ? "md:col-span-2" : ""}`}>
      <SpotlightCard className="flex h-full flex-col">
        <p className="inline-flex items-center gap-2 self-start rounded-full border border-black/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink dark:border-white/10">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden />
          {item.status}
        </p>
        <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-black dark:text-white">{item.title}</h3>
        {item.authors !== undefined && (
          <p className="mt-1 text-sm text-black/55 dark:text-white/55">{item.authors.join(", ")}</p>
        )}
        <p className="mt-2 font-medium text-black/80 dark:text-white/80">{item.tagline}</p>

        <div className={`mt-4 ${wide ? "grid gap-6 md:grid-cols-[1.1fr_1fr] md:gap-10" : ""}`}>
          <p className="text-sm leading-6 text-black/70 dark:text-white/70">{item.summary}</p>
          <ul
            className={`space-y-2 ${
              wide ? "border-black/10 md:border-l md:pl-8 dark:border-white/10" : "mt-4"
            }`}
          >
            {item.points.map((point) => (
              <li key={point} className="flex gap-2.5 text-sm text-black/70 dark:text-white/70">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-primary" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto pt-6">
          <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
            {item.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-0.5 text-xs text-black/65 dark:border-white/10 dark:bg-white/5 dark:text-white/65"
              >
                {tech}
              </li>
            ))}
          </ul>
          {item.links.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-black/10 pt-4 dark:border-white/10">
              {item.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group inline-flex items-center gap-1 text-sm font-medium text-black underline-offset-4 hover:underline dark:text-white"
                >
                  {link.label} <ArrowRight className="h-3.5 w-3.5 text-gold-ink transition group-hover:translate-x-0.5" aria-hidden />
                </Link>
              ))}
            </div>
          )}
        </div>
      </SpotlightCard>
    </li>
  );
}
