import type { Metadata } from "next";

import JudgeConsole from "@/components/efc/JudgeConsole";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/efc/judge",
  title: "Judges: Engineering Family Challenge",
  description: "Judges sign in to score Engineering Family Challenge teams on the rubric and record each member's individual viva.",
  ogSlug: "efc",
  ogAlt: "Engineering Family Challenge judging",
  noindex: true,
});

export default function EfcJudgePage() {
  return (
    <div className="container-default pb-24 pt-14 sm:pt-20"><div className="max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Engineering Family Challenge</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#0e0e0e] dark:text-white">Judging</h1>
      <div className="mt-8">
        <JudgeConsole />
      </div>
    </div></div>
  );
}
