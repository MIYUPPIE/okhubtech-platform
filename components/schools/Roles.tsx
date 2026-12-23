import { Check } from "lucide-react";

import { MILESTONES, OKHUB_PROVIDES, SCHOOL_PROVIDES } from "@/lib/schools";

import { body, eyebrow, heading, row, rowNumber } from "./styles";

/** Who does what: OKHub's list and the school's, side by side, each item on its own hairline. */
export function ProvidesColumns() {
  return (
    <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
      {[
        { title: "OKHub provides", items: OKHUB_PROVIDES },
        { title: "The school provides", items: SCHOOL_PROVIDES },
      ].map((col) => (
        <div key={col.title}>
          <h3 className={heading}>{col.title}</h3>
          <ul className="mt-6 border-b border-[#d6d6d1] dark:border-white/10">
            {col.items.map((it) => (
              <li
                key={it}
                className={`flex gap-3 border-t border-[#d6d6d1] py-4 text-base dark:border-white/10 ${body}`}
              >
                <Check className="mt-1 h-5 w-5 shrink-0 text-black/60 dark:text-white/60" aria-hidden="true" />
                {it}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** The proposed termly targets, as three numbered rows. */
export function MilestoneSteps() {
  return (
    <>
      <ol>
        {MILESTONES.map((m, i) => (
          <li key={m.when} className={row}>
            <span className={rowNumber}>{String(i + 1).padStart(2, "0")}</span>
            <div className="grid gap-x-8 gap-y-2 md:grid-cols-[minmax(0,14rem)_1fr]">
              <p className={eyebrow}>{m.when}</p>
              <p className={`text-lg ${body}`}>{m.what}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-black/55 dark:text-white/55">
        Proposed targets. Each school&apos;s are fixed in writing in its own proposal.
      </p>
    </>
  );
}
