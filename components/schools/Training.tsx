import { ChevronDown } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import {
  OPTIONAL_CHAPTERS, SESSIONS, THREE_DAY, trainingHours,
  type HandoverStep, type SchoolsTrack, type TrainingOptionCopy,
} from "@/lib/schools";

import { body, eyebrow, row, rowNumber, rowTitle } from "./styles";

/** Tracks A, B, C as lettered rows between hairlines. */
export function TrackGrid({ tracks }: { tracks: readonly SchoolsTrack[] }) {
  return (
    <ul>
      {tracks.map((t) => (
        <li key={t.track} className={row}>
          <span className={rowNumber} aria-hidden="true">
            {t.track}
          </span>
          <div className="grid gap-x-8 gap-y-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div>
              <p className={eyebrow}>Track {t.track}</p>
              <h4 className={`mt-2 ${rowTitle}`}>{t.title}</h4>
            </div>
            <p className={`text-base ${body}`}>{t.detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function IntensiveDays() {
  return (
    <ol className="mt-5 space-y-7">
      {THREE_DAY.map((d) => (
        <li key={d.day}>
          <p className="text-base font-semibold text-[#0e0e0e] dark:text-white">
            Day {d.day}: {d.title}
          </p>
          <ul className="mt-3 space-y-2.5 border-l border-[#d6d6d1] pl-4 dark:border-white/10">
            {d.blocks.map((b) => (
              <li key={b.start} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-3 text-base">
                <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{b.start}</span>
                <span className={body}>{b.activity}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function AcademySessions() {
  return (
    <ol className="mt-5">
      {SESSIONS.map((s) => (
        <li
          key={s.n}
          className="grid grid-cols-[2.5rem_1fr] items-baseline gap-3 border-t border-[#d6d6d1] py-4 text-base first:border-t-0 first:pt-0 dark:border-white/10"
        >
          <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{s.n}</span>
          <div>
            <p className="font-semibold text-[#0e0e0e] dark:text-white">
              {s.title} <span className="font-normal text-black/50 dark:text-white/50">(Ch. {s.chapters.join(", ")})</span>
            </p>
            <p className={`mt-1 ${body}`}>{s.activity}</p>
            <p className="mt-1 text-black/55 dark:text-white/55">Leaves with: {s.outcome}</p>
          </div>
        </li>
      ))}
      {OPTIONAL_CHAPTERS.map((o) => (
        <li key={o.chapter} className="border-t border-[#d6d6d1] py-3 pl-[3.25rem] text-base text-black/55 dark:border-white/10 dark:text-white/55">
          Optional, Chapter {o.chapter}: {o.note}
        </li>
      ))}
    </ol>
  );
}

/** The two ways into teacher training, side by side, each with its timetable behind a disclosure. */
export function TrainingOptions({ options }: { options: readonly TrainingOptionCopy[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {options.map((o) => (
        <SpotlightCard key={o.key} className="flex flex-col">
          <article>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <h4 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">{o.name}</h4>
              <p className="text-right">
                <span className="block font-display text-5xl font-semibold tracking-[-0.04em] text-[#0e0e0e] tabular-nums dark:text-white">{trainingHours(o.key)}</span>
                <span className={eyebrow}>contact hours</span>
              </p>
            </div>
            <dl className="mt-6 border-t border-[#d6d6d1] text-base dark:border-white/10">
              {[
                ["When", o.when],
                ["Teachers build", o.builds],
                ["After", o.after],
                ["Best for", o.bestFor],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-x-4 gap-y-1 border-b border-[#d6d6d1] py-3 sm:grid-cols-[8rem_1fr] dark:border-white/10">
                  <dt className="text-black/55 dark:text-white/55">{k}</dt>
                  <dd className="text-black/80 dark:text-white/80">{v}</dd>
                </div>
              ))}
            </dl>

            <details className="group mt-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-semibold text-[#0e0e0e] dark:text-white [&::-webkit-details-marker]:hidden">
                {o.timetableLabel}
                <ChevronDown
                  className="h-5 w-5 text-black/60 motion-safe:transition-transform group-open:rotate-180 dark:text-white/60"
                  aria-hidden="true"
                />
              </summary>
              {o.key === "intensive" ? <IntensiveDays /> : <AcademySessions />}
            </details>
          </article>
        </SpotlightCard>
      ))}
    </div>
  );
}

/** Observe, co-teach, lead: three terms as numbered rows. */
export function HandoverSteps({ steps }: { steps: readonly HandoverStep[] }) {
  return (
    <ol>
      {steps.map((h, i) => (
        <li key={h.term} className={row}>
          <span className={rowNumber}>{String(i + 1).padStart(2, "0")}</span>
          <div className="grid gap-x-8 gap-y-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div>
              <p className={eyebrow}>{h.term}</p>
              <h4 className={`mt-2 ${rowTitle}`}>{h.title}</h4>
            </div>
            <p className={`text-base ${body}`}>{h.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
