import { Check } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { MILESTONES, OKHUB_PROVIDES, SCHOOL_PROVIDES } from "@/lib/schools";

import { body, eyebrow, heading } from "./styles";

/** Who does what: OKHub's list and the school's, side by side. */
export function ProvidesColumns() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {[
        { title: "OKHub provides", items: OKHUB_PROVIDES },
        { title: "The school provides", items: SCHOOL_PROVIDES },
      ].map((col) => (
        <SpotlightCard key={col.title} className="h-full">
          <h3 className={heading}>{col.title}</h3>
          <ul className="mt-5 space-y-3">
            {col.items.map((it) => (
              <li key={it} className={`flex gap-3 text-sm ${body}`}>
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-primary text-black" aria-hidden="true">
                  <Check className="h-3 w-3" />
                </span>
                {it}
              </li>
            ))}
          </ul>
        </SpotlightCard>
      ))}
    </div>
  );
}

/** The proposed termly targets, as three steps. */
export function MilestoneSteps() {
  return (
    <>
      <ol className="grid gap-5 md:grid-cols-3">
        {MILESTONES.map((m, i) => (
          <li key={m.when} className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between gap-3">
              <span className={eyebrow}>{m.when}</span>
              <span className="font-display text-3xl font-semibold tracking-[-0.04em] text-black/15 dark:text-white/15">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <p className={`mt-3 text-sm ${body}`}>{m.what}</p>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-black/50 dark:text-white/50">
        Proposed targets. Each school&apos;s are fixed in writing in its own proposal.
      </p>
    </>
  );
}
