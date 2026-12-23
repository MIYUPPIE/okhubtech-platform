"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clsx } from "clsx";

import { cadreLabel, CADRE_KEYS, formatDate, naira, PHASES, phaseIndex, STATUS_LABELS } from "@/lib/efc";
import { type Edition, getCurrentEdition, getResults, type Results } from "@/lib/efc-api";

import { Badge, card, heading, kicker, muted } from "./ui";

type State =
  | { kind: "loading" }
  | { kind: "none" }
  | { kind: "error" }
  | { kind: "ready"; edition: Edition; results: Results | null };

/**
 * The live part of /efc: which edition is running, how far along it is,
 * which cadre is most needed, and the results once published.
 */
export default function EfcLive() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const edition = await getCurrentEdition();
        const results = edition.status === "completed" ? await getResults(edition.slug).catch(() => null) : null;
        if (alive) setState({ kind: "ready", edition, results });
      } catch (error) {
        const status = (error as { status?: number }).status;
        if (alive) setState({ kind: status === 404 ? "none" : "error" });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (state.kind === "loading") {
    return <div className={clsx(card, "animate-pulse text-sm", muted)}>Loading the current edition...</div>;
  }
  if (state.kind === "none" || state.kind === "error") {
    return (
      <div className={card}>
        <p className={kicker}>Pilot edition</p>
        <h2 className={clsx(heading, "mt-2")}>The first edition is being prepared in Ibadan.</h2>
        <p className={clsx("mt-2 text-sm", muted)}>
          {state.kind === "none"
            ? "Registration dates will be announced here. The rules below are final."
            : "We could not load the live edition right now. The rules below are final."}
        </p>
      </div>
    );
  }

  const { edition, results } = state;
  const current = phaseIndex(edition.status);
  const totalRegistered = Object.values(edition.registrations_by_cadre).reduce((a, b) => a + b, 0);
  const placesLeft = edition.hubs.reduce((a, h) => a + h.team_places_left, 0);

  return (
    <div className="space-y-6">
      <div className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className={kicker}>{edition.name}</p>
            <h2 className={clsx(heading, "mt-2 text-2xl")}>{STATUS_LABELS[edition.status] ?? edition.status}</h2>
            {edition.summary ? <p className={clsx("mt-2 max-w-2xl text-sm", muted)}>{edition.summary}</p> : null}
          </div>
          {edition.registration_open ? (
            <Link href="/efc/register/" className="btn-primary">
              Register now
            </Link>
          ) : (
            <Link href="/efc/dashboard/" className="btn-secondary">
              Student dashboard
            </Link>
          )}
        </div>

        <ol className="mt-6 grid gap-2 sm:grid-cols-5" aria-label="Competition phases">
          {PHASES.map((phase, i) => (
            <li
              key={phase.key}
              aria-current={i === current ? "step" : undefined}
              className={clsx(
                "rounded-xl border px-3 py-2 text-xs",
                i === current
                  ? "border-[#0e0e0e] bg-black/[0.03] dark:border-white dark:bg-white/[0.06] font-semibold text-black dark:text-white"
                  : i < current
                    ? "border-[#d6d6d1] text-black/50 line-through dark:border-white/10 dark:text-white/45"
                    : "border-[#d6d6d1] text-black/70 dark:border-white/10 dark:text-white/70",
              )}
            >
              {phase.title}
            </li>
          ))}
        </ol>

        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className={muted}>Registration closes</dt>
            <dd className="font-semibold text-black dark:text-white">{formatDate(edition.schedule.registration_closes_at)}</dd>
          </div>
          <div>
            <dt className={muted}>Building starts</dt>
            <dd className="font-semibold text-black dark:text-white">{formatDate(edition.schedule.build_starts_at)}</dd>
          </div>
          <div>
            <dt className={muted}>Demo day</dt>
            <dd className="font-semibold text-black dark:text-white">{formatDate(edition.schedule.demo_day_at)}</dd>
          </div>
        </dl>
      </div>

      {edition.status !== "completed" ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className={card}>
            <p className={kicker}>Who has registered</p>
            <p className={clsx("mt-2 text-sm", muted)}>
              {totalRegistered} students so far. {placesLeft} team places left.
            </p>
            <ul className="mt-4 space-y-3">
              {CADRE_KEYS.map((key) => {
                const n = edition.registrations_by_cadre[key] ?? 0;
                const max = Math.max(1, ...Object.values(edition.registrations_by_cadre));
                const needed = edition.most_needed_cadres.includes(key) && edition.registration_open;
                return (
                  <li key={key}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-black dark:text-white">
                        {cadreLabel(key)}s {needed ? <Badge tone="gold">Most needed</Badge> : null}
                      </span>
                      <span className={muted}>{n}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-black/10 dark:bg-white/10">
                      <div className="h-2 rounded-full bg-[#0e0e0e] dark:bg-white" style={{ width: `${(n / max) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className={card}>
            <p className={kicker}>The challenge</p>
            {edition.challenges.map((c) => (
              <div key={c.id} className="mt-3">
                <h3 className="font-display text-lg font-semibold text-black dark:text-white">{c.title}</h3>
                <p className={clsx("mt-1 text-sm", muted)}>{c.problem}</p>
                <p className="mt-2 text-sm text-black/80 dark:text-white/80">{c.brief}</p>
                {c.requirements.length > 0 ? (
                  <ul className={clsx("mt-3 list-disc space-y-1 pl-5 text-sm", muted)}>
                    {c.requirements.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                ) : null}
                <p className={clsx("mt-3 text-xs", muted)}>
                  Materials budget: {naira(c.budget_cap_ngn)}
                  {c.sponsor_name ? ` · Set by ${c.sponsor_name}` : ""}
                </p>
              </div>
            ))}
            <p className={clsx("mt-4 text-xs", muted)}>
              Build {edition.hubs.length === 1 ? "hub" : "hubs"}: {edition.hubs.map((h) => `${h.name}, ${h.city}`).join("; ")}
            </p>
          </div>
        </div>
      ) : null}

      {results ? <ResultsBoard results={results} /> : null}
    </div>
  );
}

function ResultsBoard({ results }: { results: Results }) {
  return (
    <div className={card} id="results">
      <p className={kicker}>Results</p>
      <h2 className={clsx(heading, "mt-2 text-2xl")}>{results.edition}</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {results.awards.map((a) => (
          <li key={a.award_key} className="rounded-xl border border-[#d6d6d1] bg-white dark:border-white/10 dark:bg-[#141414] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{a.award}</p>
            <p className="mt-1 font-display font-semibold text-black dark:text-white">{a.participant ?? a.team}</p>
            {a.participant ? <p className={clsx("text-xs", muted)}>{a.team}</p> : null}
          </li>
        ))}
      </ul>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className={muted}>
            <tr>
              <th className="py-2 pr-3 font-medium">Rank</th>
              <th className="py-2 pr-3 font-medium">Team</th>
              <th className="py-2 pr-3 font-medium">Members</th>
              <th className="py-2 pr-3 text-right font-medium">Score</th>
            </tr>
          </thead>
          <tbody>
            {results.standings.map((row) => (
              <tr key={row.team_id} className="border-t border-[#d6d6d1] align-top dark:border-white/10">
                <td className="py-2 pr-3 font-semibold text-black dark:text-white">{row.rank ?? "-"}</td>
                <td className="py-2 pr-3 text-black dark:text-white">{row.name}</td>
                <td className={clsx("py-2 pr-3 text-xs", muted)}>
                  {row.members.map((m) => `${m.full_name} (${cadreLabel(m.cadre)})`).join(", ")}
                </td>
                <td className="py-2 text-right font-semibold text-black dark:text-white">{row.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={clsx("mt-3 text-xs", muted)}>A dash means the team did not meet every prize rule; its score still counts toward the record.</p>
      </div>
    </div>
  );
}
