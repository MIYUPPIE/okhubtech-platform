"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { BOOTCAMP_ICONS } from "@/lib/bootcamp";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";

/**
 * One link per build, to its card on /bootcamp. Same hybrid path as
 * BootcampBuilds: build-time copy in the HTML, the admin's published version
 * swapped in on screen.
 */
export default function BootcampProjectLinks({ initial }: { initial: Loaded<"bootcamp-projects"> }) {
  const projects = useLiveContent(initial);

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => {
        const Icon = BOOTCAMP_ICONS[project.icon];
        return (
          <li key={project.id}>
            <Link href={`/bootcamp#${project.id}`} className="group block h-full rounded-3xl">
              <SpotlightCard className="flex h-full items-center gap-4 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-black/10 text-gold-ink dark:border-white/10">
                  {Icon !== undefined && <Icon className="h-5 w-5" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] tabular-nums text-black/40 dark:text-white/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="block text-sm font-medium text-black dark:text-white">{project.title}</span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-black/30 transition group-hover:text-black dark:text-white/30 dark:group-hover:text-white"
                  aria-hidden
                />
              </SpotlightCard>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
