"use client";

import SpotlightCard from "@/components/site/SpotlightCard";
import { BOOTCAMP_ICONS, type BootcampProject } from "@/lib/bootcamp";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";

/**
 * The cohort's builds as a plain grid of cards, kept in step with the admin
 * panel.
 *
 * Renders the build-time copy first (so the exported HTML has every project
 * and every anchor), then swaps in the API's published version if it changed
 * and passes the contract. Icons are stored as names and mapped here.
 *
 * Layout: two columns from md, three from lg, so six projects fill two even
 * rows. Other counts still flow; the last row may simply be short.
 */
export default function BootcampBuilds({ initial }: { initial: Loaded<"bootcamp-projects"> }) {
  const projects = useLiveContent(initial);

  return (
    <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <BuildCard key={project.id} project={project} index={index} />
      ))}
    </ol>
  );
}

function BuildCard({ project, index }: { project: BootcampProject; index: number }) {
  const Icon = BOOTCAMP_ICONS[project.icon];

  return (
    <li id={project.id} className="scroll-mt-28">
      <SpotlightCard className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm tabular-nums text-black/50 dark:text-white/50" aria-hidden>
            {String(index + 1).padStart(2, "0")}
          </span>
          {Icon !== undefined && <Icon className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden />}
        </div>

        <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">{project.title}</h3>
        {project.board !== undefined && (
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{project.board}</p>
        )}

        <p className="mt-4 flex-1 text-base leading-7 text-black/70 dark:text-white/70">{project.summary}</p>
        <ul className="mt-6 space-y-2.5 border-t border-[#d6d6d1] pt-5 dark:border-white/10">
          {project.capabilities.map((capability) => (
            <li key={capability} className="flex gap-3 text-base text-black/70 dark:text-white/70">
              <span className="mt-[0.7em] h-px w-3 shrink-0 bg-black/40 dark:bg-white/40" aria-hidden />
              {capability}
            </li>
          ))}
        </ul>
      </SpotlightCard>
    </li>
  );
}
