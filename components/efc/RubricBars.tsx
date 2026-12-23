"use client";

/**
 * The judging rubric as rows, each weight drawn as a bar that grows to its
 * share when the table scrolls into view. The numbers are in the markup
 * from the start; the bars only illustrate them. Reduced motion: drawn.
 */

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";

import type { Criterion } from "@/lib/efc";

export default function RubricBars({ rubric }: { rubric: readonly Criterion[] }) {
  const ref = useRef<HTMLTableElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion() ?? false;
  const max = Math.max(...rubric.map((c) => c.weight));

  return (
    <table ref={ref} className="w-full text-left">
      <caption className="sr-only">Judging criteria and weights</caption>
      <thead>
        <tr className="text-sm text-black/55 dark:text-white/55">
          <th scope="col" className="pb-3 font-medium">Criterion</th>
          <th scope="col" className="pb-3 text-right font-medium">Weight</th>
        </tr>
      </thead>
      <tbody>
        {rubric.map((c, i) => (
          <tr key={c.key} className="border-t border-[#d6d6d1] align-top dark:border-white/10">
            <td className="py-5 pr-6">
              <p className="font-display text-xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">{c.label}</p>
              <p className="mt-1 text-base text-black/65 dark:text-white/65">{c.guide}</p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10" aria-hidden="true">
                <motion.div
                  className="h-full origin-left rounded-full bg-[#0e0e0e] dark:bg-white"
                  style={{ width: `${(c.weight / max) * 100}%` }}
                  initial={false}
                  animate={{ scaleX: reduce || inView ? 1 : 0 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 20, delay: 0.08 * i }}
                />
              </div>
            </td>
            <td className="py-5 text-right font-display text-2xl font-semibold tabular-nums tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
              {c.weight}%
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
