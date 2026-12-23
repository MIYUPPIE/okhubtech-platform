import Link from "next/link";

import { PATHWAY, TOOLS } from "@/lib/schools";

import { body, card, eyebrow, type KitNames } from "./styles";

/**
 * JSS1 to SS3 as a vertical timeline: a gold rail on the left, one stage per
 * stop, each with its book chapters and the kits it uses.
 */
export function PathwayTimeline({ kitNames }: { kitNames: KitNames }) {
  return (
    <ol className="relative space-y-5 pl-10 sm:pl-14">
      <span
        className="absolute bottom-6 left-[15px] top-6 w-px bg-gradient-to-b from-gold-primary via-black/15 to-transparent sm:left-[23px] dark:via-white/15"
        aria-hidden="true"
      />
      {PATHWAY.map((s, i) => (
        <li key={s.stage} className="relative">
          <span
            className="absolute -left-10 top-6 grid h-8 w-8 place-items-center rounded-full border border-black/10 bg-gold-primary font-display text-sm font-semibold text-black shadow-sm sm:-left-14 sm:h-12 sm:w-12 sm:text-base dark:border-white/10"
            aria-hidden="true"
          >
            {i + 1}
          </span>
          <div className={`${card} grid gap-4 md:grid-cols-[200px_1fr_220px] md:items-start`}>
            <div>
              <p className={eyebrow}>Stage {i + 1}</p>
              <h4 className="mt-1 font-display text-lg font-semibold text-black dark:text-white">{s.stage}</h4>
              <p className="text-sm text-black/55 dark:text-white/55">{s.level}</p>
            </div>
            <p className={body}>{s.detail}</p>
            <div className="space-y-2 text-sm">
              <p className="inline-flex rounded-full border border-black/10 px-3 py-1 text-xs text-black/70 dark:border-white/15 dark:text-white/70">
                Book: {s.chapters}
              </p>
              <p className="text-black/55 dark:text-white/55">
                Kit:{" "}
                {s.kits.length === 0
                  ? "any lab kit"
                  : s.kits.map((slug, j) => (
                      <span key={slug}>
                        {j > 0 && ", "}
                        <Link
                          href={`/kits#${slug}`}
                          className="text-black underline underline-offset-4 hover:opacity-70 dark:text-white"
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

/** The tools students meet, in the order they meet them. */
export function ToolStrip() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {TOOLS.map((t, i) => (
        <li
          key={t.tool}
          className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-white/5"
        >
          <p className="flex items-baseline justify-between gap-3">
            <span className="font-medium text-black dark:text-white">
              <span className="mr-2 font-mono text-xs text-black/40 dark:text-white/40">{String(i + 1).padStart(2, "0")}</span>
              {t.tool}
            </span>
            <span className="shrink-0 text-xs text-black/50 dark:text-white/50">{t.level}</span>
          </p>
          <p className={`mt-2 text-sm ${body}`}>{t.detail}</p>
        </li>
      ))}
    </ol>
  );
}
