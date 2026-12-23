"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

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
    <ol className="border-b border-[#d6d6d1] sm:grid sm:grid-cols-2 sm:gap-x-10 dark:border-white/10">
      {projects.map((project, index) => {
        const Icon = BOOTCAMP_ICONS[project.icon];
        return (
          <li key={project.id} className="border-t border-[#d6d6d1] dark:border-white/10">
            <Link
              href={`/bootcamp#${project.id}`}
              className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{String(index + 1).padStart(2, "0")}</span>
              <span className="flex min-w-0 items-center gap-3">
                {Icon !== undefined && <Icon className="h-5 w-5 shrink-0 text-black/60 dark:text-white/60" aria-hidden />}
                <span className="font-display text-xl font-semibold tracking-[-0.01em] text-[#0e0e0e] underline-offset-4 group-hover:underline dark:text-white">
                  {project.title}
                </span>
              </span>
              <ArrowUpRight
                className="h-5 w-5 shrink-0 text-black/40 transition group-hover:text-black motion-reduce:transition-none dark:text-white/40 dark:group-hover:text-white"
                aria-hidden
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
