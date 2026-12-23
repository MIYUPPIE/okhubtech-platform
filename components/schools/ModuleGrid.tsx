"use client";

import { Cpu } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { BOOTCAMP_ICONS } from "@/lib/bootcamp";
import { useLiveContent } from "@/lib/content/live";
import type { Loaded } from "@/lib/content/types";

import { body, eyebrow, heading } from "./styles";

/**
 * The student modules: the current 4IR Bootcamp build list, baked in at build
 * time and refreshed from the admin panel once the page is on screen.
 */
export default function ModuleGrid({ initial }: { initial: Loaded<"bootcamp-projects"> }) {
  const projects = useLiveContent(initial);

  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, i) => {
        const Icon = BOOTCAMP_ICONS[p.icon] ?? Cpu;
        return (
          <li key={p.id}>
            <SpotlightCard className="h-full">
              <div className="flex items-center justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-black/10 bg-[#f4f1e8] dark:border-white/10 dark:bg-white/5">
                  <Icon className="h-5 w-5 text-gold-ink" aria-hidden="true" />
                </span>
                <span className="font-display text-3xl font-semibold tracking-[-0.04em] text-black/15 dark:text-white/15">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <p className={`mt-5 ${eyebrow}`}>
                Module {String(i + 1).padStart(2, "0")}
                {p.board !== undefined && <> &middot; {p.board}</>}
              </p>
              <h3 className={`mt-2 ${heading}`}>{p.title}</h3>
              <p className={`mt-2 text-sm ${body}`}>{p.summary}</p>
            </SpotlightCard>
          </li>
        );
      })}
    </ol>
  );
}
