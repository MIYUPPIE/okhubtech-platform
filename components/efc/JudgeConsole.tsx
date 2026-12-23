"use client";

import { useCallback, useEffect, useState } from "react";
import { clsx } from "clsx";

import { cadreLabel, naira, RUBRIC } from "@/lib/efc";
import { clearToken, EfcApiError, judge, type JudgeTeam, readToken, saveToken } from "@/lib/efc-api";

import { Badge, buttonSecondary, card, errorMessage, Field, heading, inputClass, kicker, muted, Notice, Spinner, TokenSignIn } from "./ui";

const DEFAULT_SCORE = 5;

/** Weighted preview for one judge's marks, out of 100. Collaboration here is the judge's half only. */
export function weightedPreview(marks: Record<string, number>): number {
  return RUBRIC.reduce((sum, c) => sum + (c.weight * (marks[c.key] ?? 0)) / 10, 0);
}

export default function JudgeConsole() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [teams, setTeams] = useState<JudgeTeam[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const load = useCallback(async (t: string) => {
    const list = await judge(t).teams();
    setTeams(list);
    return list;
  }, []);

  useEffect(() => {
    const saved = readToken("judge");
    setToken(saved);
    setReady(true);
    if (saved) {
      load(saved).catch((err) => {
        if (err instanceof EfcApiError && err.status === 401) {
          clearToken("judge");
          setToken(null);
        }
        setError(errorMessage(err));
      });
    }
  }, [load]);

  if (!ready) return <Spinner />;
  if (!token || !teams) {
    if (token && !error) return <Spinner label="Loading teams" />;
    return (
      <TokenSignIn
        title="Judge sign in"
        description="Paste the judge access token the organisers gave you. It starts with efcj_."
        placeholder="efcj_..."
        busy={busy}
        error={error}
        onSubmit={async (t) => {
          setBusy(true);
          setError(null);
          try {
            await load(t);
            saveToken("judge", t);
            setToken(t);
          } catch (err) {
            setError(errorMessage(err));
          } finally {
            setBusy(false);
          }
        }}
      />
    );
  }

  const team = teams.find((t) => t.id === selected) ?? null;
  const scored = teams.filter((t) => t.scored).length;
  const scoreable = teams.filter((t) => !t.conflict_of_interest).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className={clsx(card, "h-fit")}>
        <p className={kicker}>Teams</p>
        <p className={clsx("mt-1 text-sm", muted)}>{scored} of {scoreable} scored</p>
        <ul className="mt-4 space-y-2">
          {teams.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setSelected(t.id)}
                aria-current={selected === t.id ? "true" : undefined}
                className={clsx(
                  "w-full rounded-xl border px-3 py-2 text-left text-sm transition",
                  selected === t.id ? "border-[#0e0e0e] bg-black/[0.03] dark:border-white dark:bg-white/[0.06]" : "border-[#d6d6d1] hover:border-black/30 dark:border-white/10",
                )}
              >
                <span className="block font-medium text-black dark:text-white">{t.name}</span>
                <span className="mt-1 flex gap-1">
                  {t.conflict_of_interest ? <Badge tone="bad">conflict</Badge> : t.scored ? <Badge tone="good">scored</Badge> : <Badge>to score</Badge>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {teams.length === 0 ? <p className={clsx("text-sm", muted)}>No competing teams yet.</p> : null}
        <button
          type="button"
          className={clsx(buttonSecondary, "mt-5 w-full")}
          onClick={() => {
            clearToken("judge");
            setToken(null);
            setTeams(null);
          }}
        >
          Sign out
        </button>
      </aside>

      <section>
        {team ? (
          <ScoreTeam
            key={team.id}
            team={team}
            token={token}
            onSaved={() => load(token).catch(() => undefined)}
          />
        ) : (
          <div className={card}>
            <h2 className={heading}>Choose a team</h2>
            <p className={clsx("mt-2 text-sm", muted)}>
              Score each team on the six criteria after its live demo, then hold a short viva with every member: each one
              explains and demonstrates their own contribution. A simple solution that works beats a polished one that does not.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function ScoreTeam({ team, token, onSaved }: { team: JudgeTeam; token: string; onSaved: () => void }) {
  // Start from this judge's own saved marks, so reopening a team edits them.
  const [marks, setMarks] = useState<Record<string, number>>(() =>
    Object.fromEntries(RUBRIC.map((c) => [c.key, Number(team.my_score?.[c.key] ?? DEFAULT_SCORE)])),
  );
  const [safety, setSafety] = useState(Boolean(team.my_score?.safety_concern));
  const [notes, setNotes] = useState(team.my_score?.notes ?? "");
  const [vivas, setVivas] = useState<Record<number, { score: number; notes: string }>>(() =>
    Object.fromEntries(
      team.members.map((m) => {
        const saved = team.my_vivas.find((v) => v.participant_id === m.id);
        return [m.id, { score: Number(saved?.score ?? DEFAULT_SCORE), notes: saved?.notes ?? "" }];
      }),
    ),
  );
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  if (team.conflict_of_interest) {
    return (
      <div className={card}>
        <h2 className={heading}>{team.name}</h2>
        <div className="mt-4">
          <Notice tone="warning">A member of this team studies at your institution, so another judge scores it.</Notice>
        </div>
      </div>
    );
  }

  async function save() {
    setBusy(true);
    setFlash(null);
    try {
      const api = judge(token);
      await api.score(team.id, { ...marks, safety_concern: safety, notes: notes || null });
      await api.vivas(team.id, team.members.map((m) => ({ participant_id: m.id, score: vivas[m.id]!.score, notes: vivas[m.id]!.notes || undefined })));
      setFlash({ tone: "success", text: `Scores and vivas for ${team.name} saved. You can change them until results are published.` });
      onSaved();
    } catch (err) {
      setFlash({ tone: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  const over = team.budget_cap_ngn !== null && team.bom_cost_ngn !== null && team.bom_cost_ngn > team.budget_cap_ngn;

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className={card}>
        <p className={kicker}>{team.challenge}</p>
        <h2 className={clsx(heading, "mt-2 text-2xl")}>{team.name}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {team.members.map((m) => (
            <li key={m.id}><Badge>{cadreLabel(m.cadre)}: {m.full_name}</Badge></li>
          ))}
        </ul>
        {team.final_summary ? <p className={clsx("mt-4 whitespace-pre-line text-sm", muted)}>{team.final_summary}</p> : <p className={clsx("mt-4 text-sm", muted)}>No final submission.</p>}
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className={muted}>Bill of materials</dt>
            <dd className={clsx("font-semibold", over ? "text-red-700 dark:text-red-400" : "text-black dark:text-white")}>
              {naira(team.bom_cost_ngn)} {team.budget_cap_ngn !== null ? `of ${naira(team.budget_cap_ngn)}` : ""}
            </dd>
          </div>
          <div>
            <dt className={muted}>Local content</dt>
            <dd className="font-semibold text-black dark:text-white">{team.local_content_percent ?? "-"}%</dd>
          </div>
          <div>
            <dt className={muted}>Links</dt>
            <dd className="space-x-3">
              {team.demo_video_url ? <a href={team.demo_video_url} target="_blank" rel="noreferrer" className="font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white">Demo video</a> : null}
              {team.repository_url ? <a href={team.repository_url} target="_blank" rel="noreferrer" className="font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white">Files</a> : null}
            </dd>
          </div>
        </dl>
      </div>

      <fieldset className={card}>
        <legend className={clsx(heading, "px-1")}>Rubric (0 to 10)</legend>
        <div className="mt-4 space-y-5">
          {RUBRIC.map((c) => (
            <div key={c.key}>
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={`s-${c.key}`} className="font-medium text-black dark:text-white">
                  {c.label} <span className={clsx("text-xs", muted)}>({c.weight}%)</span>
                </label>
                <output htmlFor={`s-${c.key}`} className="font-display text-lg font-semibold tabular-nums text-[#0e0e0e] dark:text-white">{marks[c.key]!.toFixed(1)}</output>
              </div>
              <input
                id={`s-${c.key}`}
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={marks[c.key]}
                onChange={(e) => setMarks({ ...marks, [c.key]: Number(e.target.value) })}
                className="mt-2 w-full accent-[#0e0e0e] dark:accent-white"
                disabled={busy}
              />
              <p className={clsx("text-xs", muted)}>{c.guide}</p>
            </div>
          ))}
        </div>
        <p className={clsx("mt-5 text-sm", muted)}>
          Your weighted marks: <span className="font-semibold text-black dark:text-white">{weightedPreview(marks).toFixed(1)} / 100</span>. The final
          collaboration score blends the judges&apos; average with the team&apos;s measured work balance.
        </p>
        <label className="mt-5 flex items-start gap-3 text-sm text-black dark:text-white">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-red-600" checked={safety} onChange={(e) => setSafety(e.target.checked)} disabled={busy} />
          <span>
            <span className="font-semibold">Flag a safety concern.</span> The team cannot win a prize until the organisers inspect it and clear the flag.
          </span>
        </label>
        <Field label="Notes (for organisers)" htmlFor="s-notes" className="mt-4">
          <textarea id="s-notes" rows={3} className={inputClass} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={3000} disabled={busy} />
        </Field>
      </fieldset>

      <fieldset className={card}>
        <legend className={clsx(heading, "px-1")}>Individual vivas</legend>
        <p className={clsx("mt-1 text-sm", muted)}>
          Ask each member to explain and demonstrate their own part. Each must average 5 or more across judges for the team to win a prize.
        </p>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {team.members.map((m) => (
            <li key={m.id} className="rounded-xl border border-[#d6d6d1] p-4 dark:border-white/10">
              <div className="flex items-baseline justify-between">
                <label htmlFor={`v-${m.id}`} className="font-medium text-black dark:text-white">
                  {m.full_name} <span className={clsx("text-xs", muted)}>{cadreLabel(m.cadre)}</span>
                </label>
                <output htmlFor={`v-${m.id}`} className="font-display text-lg font-semibold tabular-nums text-[#0e0e0e] dark:text-white">{vivas[m.id]!.score.toFixed(1)}</output>
              </div>
              <input
                id={`v-${m.id}`}
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={vivas[m.id]!.score}
                onChange={(e) => setVivas({ ...vivas, [m.id]: { ...vivas[m.id]!, score: Number(e.target.value) } })}
                className="mt-2 w-full accent-[#0e0e0e] dark:accent-white"
                disabled={busy}
              />
              <label htmlFor={`vn-${m.id}`} className="sr-only">Viva notes for {m.full_name}</label>
              <input id={`vn-${m.id}`} className={clsx(inputClass, "mt-2")} placeholder="Notes (optional)" value={vivas[m.id]!.notes} onChange={(e) => setVivas({ ...vivas, [m.id]: { ...vivas[m.id]!, notes: e.target.value } })} disabled={busy} />
            </li>
          ))}
        </ul>
      </fieldset>

      {flash ? <Notice tone={flash.tone}>{flash.text}</Notice> : null}
      <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Saving..." : team.scored ? "Update scores" : "Save scores"}</button>
    </form>
  );
}
