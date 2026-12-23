import Link from "next/link";

import type { PathwayStage, SchoolsTool } from "@/lib/schools";

import { body, eyebrow, row, rowNumber, rowTitle, type KitNames } from "./styles";

/**
 * JSS1 to SS3 as numbered rows between hairlines: one stage per row, each
 * with its book chapters and the kits it uses.
 */
export function PathwayTimeline({ kitNames, stages }: { kitNames: KitNames; stages: readonly PathwayStage[] }) {
  return (
    <ol>
      {stages.map((s, i) => (
        <li key={s.stage} className={row}>
          <span className={rowNumber} aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,15rem)]">
            <div>
              <p className={eyebrow}>Stage {i + 1}</p>
              <h4 className={`mt-2 ${rowTitle}`}>{s.stage}</h4>
              <p className="mt-1 text-base text-black/55 dark:text-white/55">{s.level}</p>
            </div>
            <p className={`text-base ${body}`}>{s.detail}</p>
            <div className="space-y-3 text-base">
              <p className="inline-flex rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/70 dark:border-white/10 dark:text-white/70">
                Book: {s.chapters}
              </p>
              <p className="text-black/60 dark:text-white/60">
                Kit:{" "}
                {s.kits.length === 0
                  ? "any lab kit"
                  : s.kits.map((slug, j) => (
                      <span key={slug}>
                        {j > 0 && ", "}
                        <Link
                          href={`/kits#${slug}`}
                          className="text-[#0e0e0e] underline underline-offset-4 hover:opacity-70 dark:text-white"
                        >
                          {kitNames[slug] ?? slug}
                        </Link>
                      </span>
                    ))}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The tools students meet, in the order they meet them: three plain columns, each under a hairline. */
export function ToolStrip({ tools }: { tools: readonly SchoolsTool[] }) {
  return (
    <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((t, i) => (
        <li key={t.tool} className="border-t border-[#d6d6d1] pt-5 dark:border-white/10">
          <p className="flex items-baseline justify-between gap-3">
            <span className={rowNumber}>{String(i + 1).padStart(2, "0")}</span>
            <span className="text-sm text-black/55 dark:text-white/55">{t.level}</span>
          </p>
          <p className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">{t.tool}</p>
          <p className={`mt-2 text-base ${body}`}>{t.detail}</p>
        </li>
      ))}
    </ol>
  );
}
