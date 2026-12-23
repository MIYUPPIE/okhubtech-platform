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
    <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, i) => {
        const Icon = BOOTCAMP_ICONS[p.icon] ?? Cpu;
        return (
          <li key={p.id}>
            <SpotlightCard className="h-full">
              <div className="flex items-center justify-between gap-3">
                <p className={eyebrow}>
                  Module {String(i + 1).padStart(2, "0")}
                  {p.board !== undefined && <> &middot; {p.board}</>}
                </p>
                <Icon className="h-5 w-5 shrink-0 text-black/60 dark:text-white/60" aria-hidden="true" />
              </div>
              <h3 className={`mt-6 ${heading}`}>{p.title}</h3>
              <p className={`mt-3 text-base ${body}`}>{p.summary}</p>
            </SpotlightCard>
          </li>
        );
      })}
    </ol>
  );
}
