import { ChevronDown } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { HANDOVER, OPTIONAL_CHAPTERS, SESSIONS, THREE_DAY, TRACKS, TRAINING_OPTIONS } from "@/lib/schools";

import { body, eyebrow, heading } from "./styles";

/** Tracks A, B, C. B is the core (lib/schools.ts says so), so it carries the moving gold edge. */
export function TrackGrid() {
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {TRACKS.map((t) => {
        const inner = (
          <>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-primary font-display text-lg font-semibold text-black">
              {t.track}
            </span>
            <p className={`mt-5 ${eyebrow}`}>Track {t.track}</p>
            <h4 className={`mt-1 ${heading}`}>{t.title}</h4>
            <p className={`mt-2 text-sm ${body}`}>{t.detail}</p>
          </>
        );
        return (
          <li key={t.track}>
            {t.track === "B" ? (
              <div className="moving-border h-full rounded-3xl p-[1.5px] shadow-sm">
                <div className="h-full rounded-[calc(1.5rem-1.5px)] bg-white p-6 dark:bg-[#0b0b0b]">{inner}</div>
              </div>
            ) : (
              <SpotlightCard className="h-full">{inner}</SpotlightCard>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function IntensiveDays() {
  return (
    <ol className="mt-4 space-y-6">
      {THREE_DAY.map((d) => (
        <li key={d.day}>
          <p className="font-medium text-black dark:text-white">
            Day {d.day}: {d.title}
          </p>
          <ul className="mt-3 space-y-2 border-l border-black/10 pl-4 dark:border-white/10">
            {d.blocks.map((b) => (
              <li key={b.start} className="grid grid-cols-[52px_1fr] gap-3 text-sm">
                <span className="font-mono text-black/50 dark:text-white/50">{b.start}</span>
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
    <ol className="mt-4 space-y-4">
      {SESSIONS.map((s) => (
        <li key={s.n} className="grid grid-cols-[2rem_1fr] gap-3 text-sm">
          <span className="grid h-7 w-7 place-items-center rounded-full border border-black/10 font-mono text-xs text-black/60 dark:border-white/15 dark:text-white/60">
            {s.n}
          </span>
          <div>
            <p className="font-medium text-black dark:text-white">
              {s.title} <span className="font-normal text-black/50 dark:text-white/50">(Ch. {s.chapters.join(", ")})</span>
            </p>
            <p className={`mt-1 ${body}`}>{s.activity}</p>
            <p className="mt-1 text-black/55 dark:text-white/55">Leaves with: {s.outcome}</p>
          </div>
        </li>
      ))}
      {OPTIONAL_CHAPTERS.map((o) => (
        <li key={o.chapter} className="pl-11 text-sm text-black/55 dark:text-white/55">
          Optional, Chapter {o.chapter}: {o.note}
        </li>
      ))}
    </ol>
  );
}

/** The two ways into teacher training, side by side, each with its timetable behind a disclosure. */
export function TrainingOptions() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {TRAINING_OPTIONS.map((o) => (
        <SpotlightCard key={o.key} className="flex flex-col">
          <article>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <h4 className="font-display text-2xl font-semibold tracking-[-0.02em] text-black dark:text-white">{o.name}</h4>
              <p className="text-right">
                <span className="block font-display text-4xl font-semibold tracking-[-0.04em] text-gold-ink">{o.hours}</span>
                <span className={eyebrow}>contact hours</span>
              </p>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              {[
                ["When", o.when],
                ["Teachers build", o.builds],
                ["After", o.after],
                ["Best for", o.bestFor],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[110px_1fr] gap-3">
                  <dt className="text-black/50 dark:text-white/50">{k}</dt>
                  <dd className="text-black/80 dark:text-white/80">{v}</dd>
                </div>
              ))}
            </dl>

            <details className="group mt-6 border-t border-black/10 pt-4 dark:border-white/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-black dark:text-white [&::-webkit-details-marker]:hidden">
                {o.key === "intensive" ? "See the three days" : "See the ten sessions"}
                <ChevronDown
                  className="h-4 w-4 motion-safe:transition-transform group-open:rotate-180"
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

/** Observe, co-teach, lead: three terms as numbered steps. */
export function HandoverSteps() {
  return (
    <ol className="grid gap-5 md:grid-cols-3">
      {HANDOVER.map((h, i) => (
        <li key={h.term}>
          <SpotlightCard className="h-full">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-primary font-display text-sm font-semibold text-black">
                {i + 1}
              </span>
              <span className={eyebrow}>{h.term}</span>
            </div>
            <h4 className={`mt-4 ${heading}`}>{h.title}</h4>
            <p className={`mt-2 text-sm ${body}`}>{h.detail}</p>
          </SpotlightCard>
        </li>
      ))}
    </ol>
  );
}
