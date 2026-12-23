"use client";

import SpotlightCard from "@/components/site/SpotlightCard";
import { BOOTCAMP_ICONS, type BootcampProject } from "@/lib/bootcamp";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";

/**
 * The cohort's builds as a bento grid, kept in step with the admin panel.
 *
 * Renders the build-time copy first (so the exported HTML has every project
 * and every anchor), then swaps in the API's published version if it changed
 * and passes the contract. Icons are stored as names and mapped here.
 *
 * Layout: four columns on large screens, with the first and sixth card of
 * every six spanning two, so six projects fill two even rows. Other counts
 * still flow; the last row may simply be short.
 */
export default function BootcampBuilds({ initial }: { initial: Loaded<"bootcamp-projects"> }) {
  const projects = useLiveContent(initial);

  return (
    <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {projects.map((project, index) => (
        <BuildCard key={project.id} project={project} index={index} wide={index % 6 === 0 || index % 6 === 5} />
      ))}
    </ol>
  );
}

function BuildCard({ project, index, wide }: { project: BootcampProject; index: number; wide: boolean }) {
  const Icon = BOOTCAMP_ICONS[project.icon];

  return (
    <li id={project.id} className={`scroll-mt-28 ${wide ? "lg:col-span-2" : ""}`}>
      <SpotlightCard className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-black/10 bg-gradient-to-br from-[#fff7d6] to-white text-gold-ink dark:border-white/10 dark:from-white/10 dark:to-transparent dark:bg-transparent">
            {Icon !== undefined && <Icon className="h-6 w-6" aria-hidden />}
          </span>
          <span className="font-display text-3xl font-semibold tabular-nums text-black/15 dark:text-white/15" aria-hidden>
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-semibold text-black dark:text-white">{project.title}</h3>
        {project.board !== undefined && (
          <p className="mt-2 inline-flex self-start rounded-full border border-black/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-black/55 dark:border-white/10 dark:text-white/55">
            {project.board}
          </p>
        )}

        <div className={`mt-3 flex flex-1 flex-col gap-5 ${wide ? "lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-8" : ""}`}>
          <p className="text-black/70 dark:text-white/70">{project.summary}</p>
          <ul
            className={`mt-auto space-y-2 border-t border-black/10 pt-4 dark:border-white/10 ${
              wide ? "lg:mt-0 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0" : ""
            }`}
          >
            {project.capabilities.map((capability) => (
              <li key={capability} className="flex gap-2.5 text-sm text-black/70 dark:text-white/70">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-primary" aria-hidden />
                {capability}
              </li>
            ))}
          </ul>
        </div>
      </SpotlightCard>
    </li>
  );
}
