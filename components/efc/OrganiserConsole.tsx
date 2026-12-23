"use client";

import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { clsx } from "clsx";

import { cadreLabel, CADRE_KEYS, CONTRIBUTION_CATEGORIES, INSTITUTION_TYPES, naira, nextStatuses, PROGRAMMES, STATUS_LABELS } from "@/lib/efc";
import {
  clearToken,
  type Edition,
  EfcApiError,
  type JudgeSummary,
  type MatchingReport,
  organiser,
  type Paginated,
  type Participant,
  readToken,
  saveToken,
  type StandingRow,
  type Stats,
  type Team,
} from "@/lib/efc-api";

import { Badge, buttonDanger, buttonSecondary, card, CopyButton, errorMessage, Field, heading, inputClass, kicker, Meter, muted, Notice, Spinner, TokenSignIn } from "./ui";

type Api = ReturnType<typeof organiser>;
type Flash = { tone: "success" | "error"; text: ReactNode } | null;

const TABS = ["overview", "setup", "participants", "teams", "matching", "judges", "results"] as const;
type Tab = (typeof TABS)[number];

/** datetime-local value (browser time) -> ISO string, or null when empty. */
export function localToIso(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** ISO string -> datetime-local value in the browser's time zone. */
export function isoToLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const STATUS_ORDER = ["draft", "registration", "team_formation", "building", "judging", "completed"];

const TRANSITION_WARNINGS: Record<string, string> = {
  team_formation: "Registration closes. Students can still form and join teams; run matching next.",
  building: "Rosters lock. Every team that is not confirmed is marked incomplete and stops competing. This cannot be undone.",
  judging: "Contributions, milestones and final submissions close. Judges can score. This cannot be undone.",
  registration: "The edition becomes public and students can register.",
  draft: "The edition is hidden from the public again.",
};

export default function OrganiserConsole() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [editions, setEditions] = useState<{ id: number; slug: string; name: string; status: string }[] | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [edition, setEdition] = useState<Edition | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<Flash>(null);
  const [version, setVersion] = useState(0);

  const loadEditions = useCallback(async (t: string) => {
    const list = await organiser(t).editions();
    setEditions(list);
    setSlug((current) => current ?? list[0]?.slug ?? null);
    return list;
  }, []);

  useEffect(() => {
    const saved = readToken("organiser");
    setToken(saved);
    setReady(true);
    if (saved) {
      loadEditions(saved).catch((err) => {
        if (err instanceof EfcApiError && err.status === 401) {
          clearToken("organiser");
          setToken(null);
        }
        setError(errorMessage(err));
      });
    }
  }, [loadEditions]);

  useEffect(() => {
    if (!token || !slug) return;
    organiser(token).edition(slug).then(setEdition).catch((err) => setFlash({ tone: "error", text: errorMessage(err) }));
  }, [token, slug, version]);

  const act = useCallback(
    async (action: (api: Api) => Promise<unknown>, success: ReactNode | ((result: unknown) => ReactNode)): Promise<unknown> => {
      if (!token) return undefined;
      setBusy(true);
      setFlash(null);
      try {
        const result = await action(organiser(token));
        setFlash({ tone: "success", text: typeof success === "function" ? success(result) : success });
        setVersion((v) => v + 1);
        await loadEditions(token);
        return result ?? true;
      } catch (err) {
        const context = err instanceof EfcApiError && err.context && typeof err.context === "object" ? (err.context as { teams?: { name: string; judge_count: number }[] }) : null;
        setFlash({
          tone: "error",
          text: (
            <>
              {errorMessage(err)}
              {context?.teams ? <> Teams: {context.teams.map((t) => `${t.name} (${t.judge_count} judges)`).join(", ")}.</> : null}
            </>
          ),
        });
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [token, loadEditions],
  );

  if (!ready) return <Spinner />;
  if (!token || !editions) {
    if (token && !error) return <Spinner label="Loading editions" />;
    return (
      <TokenSignIn
        title="Organiser sign in"
        description="Paste the organiser token (EFC_ADMIN_TOKEN). It is kept only for this browser tab and is never saved to the device."
        placeholder="Organiser token"
        busy={busy}
        error={error}
        onSubmit={async (t) => {
          setBusy(true);
          setError(null);
          try {
            await loadEditions(t);
            saveToken("organiser", t);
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

  const shared = { token, slug: slug ?? "", edition, busy, act, version };

  return (
    <div className="space-y-6">
      <div className={clsx(card, "flex flex-wrap items-end justify-between gap-4")}>
        <div className="flex flex-wrap items-end gap-4">
          <Field label="Edition" htmlFor="org-edition">
            <select id="org-edition" className={clsx(inputClass, "min-w-64")} value={slug ?? ""} onChange={(e) => setSlug(e.target.value || null)}>
              {editions.length === 0 ? <option value="">No editions yet</option> : null}
              {editions.map((e) => (
                <option key={e.slug} value={e.slug}>
                  {e.name} ({STATUS_LABELS[e.status] ?? e.status})
                </option>
              ))}
            </select>
          </Field>
          <NewEdition busy={busy} act={act} onCreated={(s) => { setSlug(s); setTab("setup"); }} />
        </div>
        <button
          type="button"
          className={buttonSecondary}
          onClick={() => {
            clearToken("organiser");
            setToken(null);
            setEditions(null);
            setEdition(null);
          }}
        >
          Sign out
        </button>
      </div>

      {flash ? <Notice tone={flash.tone}>{flash.text}</Notice> : null}

      {slug && edition ? (
        <>
          <nav className="flex flex-wrap gap-2" aria-label="Organiser sections">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                aria-current={tab === t ? "page" : undefined}
                className={clsx(
                  "rounded-full px-4 py-2 text-sm font-semibold capitalize transition",
                  tab === t ? "bg-black text-white dark:bg-white dark:text-black" : "border border-black/15 text-black hover:border-black/40 dark:border-white/20 dark:text-white",
                )}
              >
                {t}
              </button>
            ))}
          </nav>
          {tab === "overview" ? <Overview {...shared} edition={edition} /> : null}
          {tab === "setup" ? <Setup {...shared} edition={edition} /> : null}
          {tab === "participants" ? <Participants {...shared} /> : null}
          {tab === "teams" ? <Teams {...shared} edition={edition} /> : null}
          {tab === "matching" ? <Matching {...shared} edition={edition} /> : null}
          {tab === "judges" ? <Judges {...shared} /> : null}
          {tab === "results" ? <ResultsTab {...shared} edition={edition} /> : null}
        </>
      ) : editions.length === 0 ? (
        <Notice tone="info">Create the first edition to begin. It starts as a hidden draft.</Notice>
      ) : (
        <Spinner />
      )}
    </div>
  );
}

type Act = (action: (api: Api) => Promise<unknown>, success: ReactNode | ((result: unknown) => ReactNode)) => Promise<unknown>;
type Shared = { token: string; slug: string; busy: boolean; act: Act; version: number };

function useLoad<T>(token: string, loader: (api: Api) => Promise<T>, deps: unknown[]): { data: T | null; error: string | null; reload: () => void } {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    loader(organiser(token))
      .then((d) => alive && (setData(d), setError(null)))
      .catch((err) => alive && setError(errorMessage(err)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, tick, ...deps]);
  return { data, error, reload: () => setTick((t) => t + 1) };
}

function NewEdition({ busy, act, onCreated }: { busy: boolean; act: Act; onCreated: (slug: string) => void }) {
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  if (!open) {
    return (
      <button type="button" className={buttonSecondary} onClick={() => setOpen(true)}>
        New edition
      </button>
    );
  }
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await act((api) => api.createEdition({ slug, name }), "Edition created as a draft. Add a hub and a challenge, then open registration.")) {
          onCreated(slug);
          setOpen(false);
        }
      }}
    >
      <Field label="Slug" htmlFor="ne-slug">
        <input id="ne-slug" className={inputClass} value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} pattern="[a-z0-9_-]+" placeholder="efc-2028" required />
      </Field>
      <Field label="Name" htmlFor="ne-name">
        <input id="ne-name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="EFC 2028" required />
      </Field>
      <button type="submit" className="btn-primary" disabled={busy}>Create</button>
      <button type="button" className={buttonSecondary} onClick={() => setOpen(false)}>Cancel</button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

function Overview({ token, slug, edition, busy, act, version }: Shared & { edition: Edition }) {
  const { data: stats, error } = useLoad<Stats>(token, (api) => api.stats(slug), [slug, version]);
  const moves = nextStatuses(edition.status);

  return (
    <div className="space-y-6">
      <div className={card}>
        <p className={kicker}>Status</p>
        <h2 className={clsx(heading, "mt-1 text-2xl")}>{STATUS_LABELS[edition.status] ?? edition.status}</h2>
        {moves.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-3">
            {moves.map((to) => {
              const back = STATUS_ORDER.indexOf(to) < STATUS_ORDER.indexOf(edition.status);
              return (
                <button
                  key={to}
                  type="button"
                  disabled={busy}
                  className={back ? buttonSecondary : "btn-primary"}
                  onClick={() => {
                    if (window.confirm(`${back ? "Go back" : "Move"} to "${STATUS_LABELS[to]}"?\n\n${TRANSITION_WARNINGS[to] ?? ""}`)) {
                      void act((api) => api.setStatus(slug, to), (r) => {
                        const res = r as { teams_marked_incomplete?: number };
                        return `Moved to ${STATUS_LABELS[to]}.${res.teams_marked_incomplete !== undefined ? ` ${res.teams_marked_incomplete} unready team(s) marked incomplete.` : ""}`;
                      });
                    }
                  }}
                >
                  {back ? "Back to" : "Move to"} {STATUS_LABELS[to]}
                </button>
              );
            })}
          </div>
        ) : edition.status === "judging" ? (
          <p className={clsx("mt-3 text-sm", muted)}>Publish results from the Results tab to complete the edition.</p>
        ) : null}
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}
      {stats ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={card}>
            <h3 className={heading}>Registrations by cadre</h3>
            <table className="mt-3 w-full text-sm">
              <thead className={muted}>
                <tr>
                  <th className="py-1 text-left font-medium">Cadre</th>
                  <th className="py-1 text-right font-medium">Pending</th>
                  <th className="py-1 text-right font-medium">Verified</th>
                  <th className="py-1 text-right font-medium">Rejected</th>
                </tr>
              </thead>
              <tbody>
                {CADRE_KEYS.map((k) => {
                  const r = stats.registrations_by_cadre[k] ?? { pending: 0, verified: 0, rejected: 0 };
                  return (
                    <tr key={k} className="border-t border-[#d6d6d1] dark:border-white/10">
                      <td className="py-1.5 text-black dark:text-white">{cadreLabel(k)}</td>
                      <td className="py-1.5 text-right">{r.pending}</td>
                      <td className="py-1.5 text-right font-semibold text-black dark:text-white">{r.verified}</td>
                      <td className="py-1.5 text-right">{r.rejected}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className={card}>
            <h3 className={heading}>Is the model working?</h3>
            <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <Stat label="Verified students on a confirmed team" value={stats.verified_on_confirmed_team_rate === null ? "-" : `${Math.round(stats.verified_on_confirmed_team_rate * 100)}%`} />
              <Stat label="Institutions per confirmed team" value={stats.average_institutions_per_confirmed_team ?? "-"} />
              <Stat label="Teams" value={Object.entries(stats.teams_by_status).map(([k, v]) => `${v} ${k}`).join(", ") || "0"} />
              <Stat label="Formed by" value={Object.entries(stats.teams_by_origin).map(([k, v]) => `${v} ${k}`).join(", ") || "-"} />
              <Stat label="Contributions verified" value={`${stats.contributions.verified} of ${stats.contributions.logged}`} />
              <Stat label="Verified hours" value={stats.contributions.verified_hours} />
            </dl>
            <h4 className="mt-5 text-sm font-semibold text-black dark:text-white">Matching pool (verified, waiting)</h4>
            <ul className={clsx("mt-1 text-sm", muted)}>
              {Object.entries(stats.matching_pool_by_hub).map(([hub, counts]) => (
                <li key={hub}>
                  {hub}: {CADRE_KEYS.map((k) => `${counts[k] ?? 0} ${k}`).join(", ")}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className={muted}>{label}</dt>
      <dd className="font-display text-lg font-semibold text-black dark:text-white">{value}</dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const DATE_FIELDS = [
  ["registration_opens_at", "Registration opens"],
  ["registration_closes_at", "Registration closes"],
  ["build_starts_at", "Building starts"],
  ["demo_day_at", "Demo day"],
  ["finale_at", "Finale"],
] as const;

const RULE_FIELDS = [
  ["min_age", "Minimum age"],
  ["max_age", "Maximum age"],
  ["guardian_consent_under", "Guardian consent under"],
  ["min_distinct_institutions", "Institutions per team (min)"],
  ["min_verified_contributions", "Verified contributions per member"],
  ["max_hours_per_contribution", "Max hours per entry"],
  ["viva_pass_mark", "Viva pass mark"],
  ["min_judges_per_team", "Judges per team (min)"],
] as const;

function Setup({ slug, edition, busy, act }: Shared & { edition: Edition }) {
  const [form, setForm] = useState(() => ({
    name: edition.name,
    summary: edition.summary ?? "",
    ...Object.fromEntries(DATE_FIELDS.map(([k]) => [k, isoToLocal(edition.schedule[k])])),
    ...Object.fromEntries(RULE_FIELDS.map(([k]) => [k, String(edition.rules[k] ?? "")])),
  }) as Record<string, string>);
  const rulesLocked = !["draft", "registration"].includes(edition.status);

  function saveEdition(e: FormEvent) {
    e.preventDefault();
    const body: Record<string, unknown> = { name: form.name, summary: form.summary || null };
    for (const [k] of DATE_FIELDS) body[k] = localToIso(form[k] ?? "");
    if (!rulesLocked) for (const [k] of RULE_FIELDS) body[k] = Number(form[k]);
    void act((api) => api.updateEdition(slug, body), "Edition saved.");
  }

  return (
    <div className="space-y-6">
      <form className={card} onSubmit={saveEdition}>
        <h3 className={heading}>Edition</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="ed-name">
            <input id="ed-name" className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Summary (public)" htmlFor="ed-summary" className="sm:col-span-2">
            <textarea id="ed-summary" rows={3} className={inputClass} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </Field>
          {DATE_FIELDS.map(([k, label]) => (
            <Field key={k} label={label} htmlFor={`ed-${k}`}>
              <input id={`ed-${k}`} type="datetime-local" className={inputClass} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </Field>
          ))}
        </div>
        <h4 className="mt-6 text-sm font-semibold text-black dark:text-white">Rules {rulesLocked ? "(locked once team formation starts)" : ""}</h4>
        <div className="mt-3 grid gap-4 sm:grid-cols-4">
          {RULE_FIELDS.map(([k, label]) => (
            <Field key={k} label={label} htmlFor={`ed-${k}`}>
              <input id={`ed-${k}`} type="number" step={k === "viva_pass_mark" ? 0.5 : 1} className={inputClass} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} disabled={rulesLocked} />
            </Field>
          ))}
        </div>
        <button type="submit" className="btn-primary mt-5" disabled={busy}>Save edition</button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={card}>
          <h3 className={heading}>Build hubs</h3>
          <ul className="mt-3 space-y-3">
            {edition.hubs.map((h) => (
              <li key={h.id} className="rounded-xl border border-[#d6d6d1] p-3 text-sm dark:border-white/10">
                <p className="font-medium text-black dark:text-white">{h.name}, {h.city} ({h.state})</p>
                <p className={muted}>{h.team_places_left} of {h.team_capacity} team places left</p>
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cap = Number(new FormData(e.currentTarget).get("cap"));
                    void act((api) => api.updateHub(slug, h.id, { team_capacity: cap }), `${h.name} capacity set to ${cap} teams.`);
                  }}
                >
                  <label htmlFor={`cap-${h.id}`} className="sr-only">Team capacity for {h.name}</label>
                  <input id={`cap-${h.id}`} name="cap" type="number" min={1} defaultValue={h.team_capacity} className={clsx(inputClass, "w-28")} />
                  <button type="submit" className={buttonSecondary} disabled={busy}>Set capacity</button>
                </form>
              </li>
            ))}
          </ul>
          <SimpleForm
            title="Add a hub"
            busy={busy}
            fields={[
              ["slug", "Slug", "ibadan"],
              ["name", "Name", "OKHub Ibadan"],
              ["city", "City", "Ibadan"],
              ["state", "State", "Oyo"],
              ["address", "Address (optional)", ""],
              ["team_capacity", "Team capacity", "20", "number"],
            ]}
            onSubmit={(v) => act((api) => api.addHub(slug, { ...v, team_capacity: Number(v.team_capacity), address: v.address || null }), "Hub added.")}
          />
        </div>

        <div className={card}>
          <h3 className={heading}>Challenges</h3>
          <ul className="mt-3 space-y-3">
            {edition.challenges.map((c) => (
              <li key={c.id} className="rounded-xl border border-[#d6d6d1] p-3 text-sm dark:border-white/10">
                <p className="font-medium text-black dark:text-white">{c.title}</p>
                <p className={muted}>Budget cap: {naira(c.budget_cap_ngn)}{c.sponsor_name ? ` · ${c.sponsor_name}` : ""}</p>
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const raw = String(new FormData(e.currentTarget).get("cap") ?? "");
                    const cap = raw === "" ? null : Number(raw);
                    void act((api) => api.updateChallenge(slug, c.id, { budget_cap_ngn: cap }), cap === null ? "Budget cap removed." : `Budget cap set to ${naira(cap)}.`);
                  }}
                >
                  <label htmlFor={`bc-${c.id}`} className="sr-only">Budget cap in naira for {c.title}</label>
                  <input id={`bc-${c.id}`} name="cap" type="number" min={0} defaultValue={c.budget_cap_ngn ?? ""} placeholder="₦ cap" className={clsx(inputClass, "w-36")} />
                  <button type="submit" className={buttonSecondary} disabled={busy}>Set budget</button>
                </form>
              </li>
            ))}
          </ul>
          <SimpleForm
            title="Add a challenge"
            busy={busy}
            fields={[
              ["slug", "Slug", "smart-factory"],
              ["title", "Title", ""],
              ["problem", "Problem (one paragraph)", "", "textarea"],
              ["brief", "Brief", "", "textarea"],
              ["requirements", "Requirements (one per line)", "", "textarea"],
              ["sponsor_name", "Sponsor (optional)", ""],
              ["budget_cap_ngn", "Budget cap in naira (optional)", "", "number"],
            ]}
            onSubmit={(v) =>
              act(
                (api) =>
                  api.addChallenge(slug, {
                    ...v,
                    requirements: v.requirements!.split("\n").map((s) => s.trim()).filter(Boolean),
                    sponsor_name: v.sponsor_name || null,
                    budget_cap_ngn: v.budget_cap_ngn ? Number(v.budget_cap_ngn) : null,
                  }),
                "Challenge added.",
              )
            }
          />
        </div>
      </div>
    </div>
  );
}

function SimpleForm({
  title,
  fields,
  busy,
  onSubmit,
}: {
  title: string;
  fields: [string, string, string, ("number" | "textarea")?][];
  busy: boolean;
  onSubmit: (values: Record<string, string>) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" className={clsx(buttonSecondary, "mt-4")} onClick={() => setOpen(true)}>
        {title}
      </button>
    );
  }
  return (
    <form
      className="mt-4 space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const values = Object.fromEntries(fields.map(([k]) => [k, String(new FormData(form).get(k) ?? "")]));
        if (await onSubmit(values)) setOpen(false);
      }}
    >
      <p className="text-sm font-semibold text-black dark:text-white">{title}</p>
      {fields.map(([k, label, placeholder, type]) => (
        <Field key={k} label={label} htmlFor={`sf-${title}-${k}`}>
          {type === "textarea" ? (
            <textarea id={`sf-${title}-${k}`} name={k} rows={3} className={inputClass} placeholder={placeholder} required={!label.includes("optional")} />
          ) : (
            <input id={`sf-${title}-${k}`} name={k} type={type ?? "text"} className={inputClass} placeholder={placeholder} required={!label.includes("optional")} />
          )}
        </Field>
      ))}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={busy}>Save</button>
        <button type="button" className={buttonSecondary} onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Participants
// ---------------------------------------------------------------------------

function Participants({ token, slug, busy, act, version }: Shared) {
  const [filters, setFilters] = useState({ verification_status: "pending", cadre: "", unassigned: "" });
  const [page, setPage] = useState(1);
  const [issued, setIssued] = useState<{ name: string; token: string } | null>(null);
  const query = Object.fromEntries(Object.entries({ ...filters, page: String(page) }).filter(([, v]) => v !== ""));
  const { data, error } = useLoad<Paginated<Participant>>(token, (api) => api.participants(slug, query), [slug, version, JSON.stringify(query)]);

  return (
    <div className="space-y-4">
      <div className={clsx(card, "flex flex-wrap gap-4")}>
        <Field label="Verification" htmlFor="pf-status">
          <select id="pf-status" className={inputClass} value={filters.verification_status} onChange={(e) => { setFilters({ ...filters, verification_status: e.target.value }); setPage(1); }}>
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </Field>
        <Field label="Cadre" htmlFor="pf-cadre">
          <select id="pf-cadre" className={inputClass} value={filters.cadre} onChange={(e) => { setFilters({ ...filters, cadre: e.target.value }); setPage(1); }}>
            <option value="">All</option>
            {CADRE_KEYS.map((k) => <option key={k} value={k}>{cadreLabel(k)}</option>)}
          </select>
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-black dark:text-white">
          <input type="checkbox" checked={filters.unassigned === "1"} onChange={(e) => { setFilters({ ...filters, unassigned: e.target.checked ? "1" : "" }); setPage(1); }} />
          Without a team
        </label>
      </div>

      {issued ? (
        <Notice tone="warning">
          New token for {issued.name} (shown once, send it to them privately): <code className="break-all font-mono">{issued.token}</code>{" "}
          <CopyButton value={issued.token} />
        </Notice>
      ) : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      {!data ? <Spinner /> : null}
      {data && data.data.length === 0 ? <Notice tone="info">No students match these filters.</Notice> : null}

      <ul className="space-y-3">
        {data?.data.map((p) => (
          <li key={p.id} className={card}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-black dark:text-white">
                  {p.full_name} <Badge tone="gold">{cadreLabel(p.cadre)}</Badge>{" "}
                  <Badge tone={p.verification_status === "verified" ? "good" : p.verification_status === "rejected" ? "bad" : "neutral"}>{p.verification_status}</Badge>
                </p>
                <p className={clsx("mt-1 text-sm", muted)}>
                  {PROGRAMMES.find((x) => x.key === p.programme)?.label ?? p.programme}, {p.level} · {p.course_of_study}
                  <br />
                  {p.institution_name} ({INSTITUTION_TYPES[p.institution_type] ?? p.institution_type})
                  <br />
                  {p.email} · {p.phone}
                  {p.guardian_name ? <><br />Guardian: {p.guardian_name}, {p.guardian_phone}</> : null}
                </p>
                {p.verification_note ? <p className={clsx("mt-1 text-xs", muted)}>Note: {p.verification_note}</p> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {p.proof_of_study_url ? (
                  <a href={p.proof_of_study_url} target="_blank" rel="noreferrer" className={buttonSecondary}>Proof of study</a>
                ) : null}
                {p.verification_status !== "verified" ? (
                  <button type="button" className="btn-primary" disabled={busy} onClick={() => act((api) => api.verifyParticipant(p.id, "verified", null), `${p.full_name} verified.`)}>
                    Verify
                  </button>
                ) : null}
                {p.verification_status !== "rejected" ? (
                  <button
                    type="button"
                    className={buttonDanger}
                    disabled={busy}
                    onClick={() => {
                      const note = window.prompt(`Why can ${p.full_name}'s proof of study not be accepted? They will see this.`);
                      if (note) void act((api) => api.verifyParticipant(p.id, "rejected", note), `${p.full_name} declined.`);
                    }}
                  >
                    Decline
                  </button>
                ) : null}
                <button
                  type="button"
                  className={buttonSecondary}
                  disabled={busy}
                  onClick={async () => {
                    if (!window.confirm(`Issue a new token for ${p.full_name}? Their old token stops working.`)) return;
                    const r = (await act((api) => api.reissueParticipantToken(p.id), "New token issued.")) as { access_token?: string } | undefined;
                    if (r?.access_token) setIssued({ name: p.full_name, token: r.access_token });
                  }}
                >
                  New token
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {data && data.last_page > 1 ? (
        <div className="flex items-center gap-3">
          <button type="button" className={buttonSecondary} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className={clsx("text-sm", muted)}>Page {data.current_page} of {data.last_page} ({data.total})</span>
          <button type="button" className={buttonSecondary} disabled={page >= data.last_page} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------

function Teams({ token, slug, edition, busy, act, version }: Shared & { edition: Edition }) {
  const { data: teams, error } = useLoad<Team[]>(token, (api) => api.teams(slug), [slug, version]);
  const [open, setOpen] = useState<number | null>(null);
  const [filter, setFilter] = useState("");

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!teams) return <Spinner />;
  const shown = teams.filter((t) => !filter || t.status === filter);

  return (
    <div className="space-y-4">
      <div className={clsx(card, "flex flex-wrap items-end gap-4")}>
        <Field label="Status" htmlFor="tf-status">
          <select id="tf-status" className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All ({teams.length})</option>
            {["forming", "confirmed", "incomplete", "withdrawn", "disqualified"].map((s) => (
              <option key={s} value={s}>{s} ({teams.filter((t) => t.status === s).length})</option>
            ))}
          </select>
        </Field>
      </div>
      {shown.length === 0 ? <Notice tone="info">No teams yet.</Notice> : null}
      <ul className="space-y-3">
        {shown.map((t) => (
          <li key={t.id} className={card}>
            <button type="button" className="flex w-full flex-wrap items-center justify-between gap-3 text-left" onClick={() => setOpen(open === t.id ? null : t.id)} aria-expanded={open === t.id}>
              <span>
                <span className="font-display text-lg font-semibold text-black dark:text-white">{t.name}</span>{" "}
                <Badge tone={t.status === "confirmed" ? "good" : t.status === "forming" ? "gold" : "bad"}>{t.status}</Badge>{" "}
                {t.working_demo === true ? <Badge tone="good">demo works</Badge> : t.working_demo === false ? <Badge tone="bad">demo failed</Badge> : null}
                {t.incubation_selected ? <Badge tone="gold">incubation</Badge> : null}
                <span className={clsx("block text-sm", muted)}>
                  {t.members.map((m) => `${m.full_name} (${cadreLabel(m.cadre)})`).join(" · ") || "No members"}
                </span>
              </span>
              <span className={clsx("text-sm", muted)}>
                {t.milestones.filter((m) => m.submission?.review_status === "accepted").length}/{t.milestones.length} milestones
                {t.milestones.some((m) => m.submission?.review_status === "pending") ? " · review waiting" : ""}
              </span>
            </button>
            {open === t.id ? <TeamDetail token={token} team={t} edition={edition} busy={busy} act={act} version={version} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeamDetail({ token, team, edition, busy, act, version }: { token: string; team: Team; edition: Edition; busy: boolean; act: Act; version: number }) {
  const { data: full } = useLoad<Team>(token, (api) => api.team(team.id), [team.id, version]);
  const judging = edition.status === "judging";
  const [outgoing, setOutgoing] = useState("");
  const [replacement, setReplacement] = useState("");
  const names = new Map(team.members.map((m) => [m.id, m.full_name]));

  return (
    <div className="mt-5 space-y-5 border-t border-[#d6d6d1] pt-5 dark:border-white/10">
      {team.status_reason ? <Notice tone="warning">{team.status_reason}</Notice> : null}
      {team.blockers.length > 0 ? (
        <ul className={clsx("list-disc pl-5 text-sm", muted)}>
          {team.blockers.map((b) => <li key={b.message}>{b.message}</li>)}
        </ul>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm text-black dark:text-white">Invite code <code className="font-mono">{team.invite_code}</code> · {team.challenge.title} · {team.hub.name}</p>
          <div className="mt-3 max-w-sm"><Meter value={team.balance_index} label="Balance index" /></div>
          <p className={clsx("mt-3 text-sm", muted)}>
            Final: {team.final_submission.submitted_at ? `${naira(team.final_submission.bom_cost_ngn)}, ${team.final_submission.local_content_percent}% local` : "not submitted"}
            {team.final_submission.demo_video_url ? <> · <a href={team.final_submission.demo_video_url} target="_blank" rel="noreferrer" className="underline">video</a></> : null}
          </p>
        </div>
        <div className="flex flex-wrap content-start gap-2">
          {judging ? (
            <>
              <button type="button" className="btn-primary" disabled={busy} onClick={() => act((api) => api.demo(team.id, true, null), `${team.name}: working demo recorded.`)}>Demo works</button>
              <button type="button" className={buttonDanger} disabled={busy} onClick={() => act((api) => api.demo(team.id, false, window.prompt("What failed? (optional)")), `${team.name}: failed demo recorded.`)}>Demo failed</button>
              <button type="button" className={buttonSecondary} disabled={busy} onClick={() => window.confirm("Mark the judges' safety flag as inspected and cleared?") && act((api) => api.safety(team.id, true), "Safety flag cleared.")}>Clear safety flag</button>
            </>
          ) : null}
          <button type="button" className={buttonSecondary} disabled={busy} onClick={() => act((api) => api.incubation(team.id, !team.incubation_selected), team.incubation_selected ? "Removed from incubation." : "Selected for incubation.")}>
            {team.incubation_selected ? "Remove from incubation" : "Select for incubation"}
          </button>
          {team.status === "forming" || team.status === "confirmed" ? (
            <>
              <button type="button" className={buttonDanger} disabled={busy} onClick={() => { const r = window.prompt("Reason for withdrawal (the team sees this):"); if (r) void act((api) => api.teamStatus(team.id, "withdrawn", r), "Team withdrawn."); }}>Withdraw</button>
              <button type="button" className={buttonDanger} disabled={busy} onClick={() => { const r = window.prompt("Reason for disqualification (the team sees this):"); if (r) void act((api) => api.teamStatus(team.id, "disqualified", r), "Team disqualified."); }}>Disqualify</button>
            </>
          ) : null}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-black dark:text-white">Milestones</h4>
        <ul className="mt-2 space-y-2">
          {team.milestones.map((m) => (
            <li key={m.key} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d6d6d1] px-3 py-2 text-sm dark:border-white/10">
              <span className="text-black dark:text-white">
                Week {m.due_week}: {m.title}{" "}
                {m.submission ? (
                  <>
                    <Badge tone={m.submission.review_status === "accepted" ? "good" : m.submission.review_status === "pending" ? "gold" : "bad"}>{m.submission.review_status.replace("_", " ")}</Badge>{" "}
                    <a href={m.submission.evidence_url} target="_blank" rel="noreferrer" className="font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white">evidence</a>
                    {m.submission.notes ? <span className={muted}> · {m.submission.notes}</span> : null}
                  </>
                ) : (
                  <Badge>not submitted</Badge>
                )}
              </span>
              {m.submission && m.submission.review_status !== "accepted" && ["building", "judging"].includes(edition.status) ? (
                <span className="flex gap-2">
                  <button type="button" className="btn-primary" disabled={busy} onClick={() => act((api) => api.reviewMilestone(team.id, m.key, "accepted", null), `${m.title} accepted.`)}>Accept</button>
                  {m.submission.review_status === "pending" ? (
                    <button type="button" className={buttonSecondary} disabled={busy} onClick={() => { const note = window.prompt("What does the team need to fix?"); if (note) void act((api) => api.reviewMilestone(team.id, m.key, "revision_requested", note), "Revision requested."); }}>Request revision</button>
                  ) : null}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      {["team_formation", "building"].includes(edition.status) && team.members.length > 0 ? (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!window.confirm("Replace this member? They are withdrawn from the edition.")) return;
            void act((api) => api.replaceMember(team.id, Number(outgoing), replacement ? Number(replacement) : null), "Member replaced. The new member must sign the charter.");
          }}
        >
          <Field label="Replace a member who dropped out" htmlFor={`rp-out-${team.id}`}>
            <select id={`rp-out-${team.id}`} className={inputClass} value={outgoing} onChange={(e) => setOutgoing(e.target.value)} required>
              <option value="">Select member...</option>
              {team.members.map((m) => <option key={m.id} value={m.id}>{m.full_name} ({cadreLabel(m.cadre)})</option>)}
            </select>
          </Field>
          <Field label="Replacement ID (blank = next waiting)" htmlFor={`rp-in-${team.id}`}>
            <input id={`rp-in-${team.id}`} type="number" className={clsx(inputClass, "w-48")} value={replacement} onChange={(e) => setReplacement(e.target.value)} />
          </Field>
          <button type="submit" className={buttonSecondary} disabled={busy}>Replace</button>
        </form>
      ) : null}

      {full?.contributions && full.contributions.length > 0 ? (
        <details>
          <summary className="cursor-pointer text-sm font-semibold text-black dark:text-white">Work log ({full.contributions.length})</summary>
          <ul className="mt-2 space-y-2">
            {full.contributions.map((c) => (
              <li key={c.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-[#d6d6d1] px-3 py-2 text-sm dark:border-white/10">
                <span>
                  <span className="font-medium text-black dark:text-white">{c.title}</span>{" "}
                  <span className={muted}>
                    {names.get(c.participant_id) ?? "Former member"} · {CONTRIBUTION_CATEGORIES[c.category] ?? c.category} · {c.hours}h ·{" "}
                    {c.verified_at ? `verified by ${names.get(c.verified_by_participant_id ?? 0) ?? "teammate"}` : "unverified"}
                  </span>{" "}
                  <a href={c.evidence_url} target="_blank" rel="noreferrer" className="font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white">evidence</a>
                </span>
                <button type="button" className={buttonDanger} disabled={busy} onClick={() => window.confirm("Remove this entry as false? This cannot be undone.") && act((api) => api.deleteContribution(c.id), "Entry removed.")}>Remove</button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Matching, judges, results
// ---------------------------------------------------------------------------

function Matching({ slug, edition, busy, act }: Shared & { edition: Edition }) {
  const [report, setReport] = useState<MatchingReport | null>(null);
  const run = async (dryRun: boolean) => {
    const r = (await act((api) => api.matching(slug, dryRun), dryRun ? "Preview ready. Nothing has changed yet." : (x) => `${(x as MatchingReport).teams_formed} team(s) formed.`)) as MatchingReport | undefined;
    if (r && typeof r === "object") setReport(r);
  };
  return (
    <div className="space-y-4">
      <div className={card}>
        <h3 className={heading}>Matching pool</h3>
        <p className={clsx("mt-2 text-sm", muted)}>
          Forms teams of four from verified students waiting in the pool, hub by hub: scarcest cadre first, then the earliest
          registered student from the least-represented institution. Preview first. Runs only during team formation.
        </p>
        {edition.status !== "team_formation" ? <div className="mt-3"><Notice tone="warning">The edition is not in team formation.</Notice></div> : null}
        <div className="mt-4 flex gap-3">
          <button type="button" className={buttonSecondary} disabled={busy} onClick={() => run(true)}>Preview</button>
          <button type="button" className="btn-primary" disabled={busy} onClick={() => window.confirm("Form these teams now?") && run(false)}>Form teams</button>
        </div>
      </div>
      {report ? (
        <div className={card}>
          <p className={kicker}>{report.dry_run ? "Preview" : "Result"}: {report.teams_formed} team(s)</p>
          {report.hubs.map((h) => (
            <div key={h.hub} className="mt-4">
              <p className="font-medium text-black dark:text-white">{h.hub}: pool of {h.pool_size}, stopped because {h.stopped_because.replaceAll("_", " ")}</p>
              <ul className="mt-2 grid gap-2 md:grid-cols-2">
                {h.teams.map((t, i) => (
                  <li key={i} className="rounded-xl border border-[#d6d6d1] p-3 text-sm dark:border-white/10">
                    <p className="font-medium text-black dark:text-white">{t.name ?? `Team ${i + 1}`}</p>
                    <ul className={muted}>
                      {t.members.map((m) => <li key={m.id}>{cadreLabel(m.cadre)}: {m.full_name}, {m.institution_name}</li>)}
                    </ul>
                  </li>
                ))}
              </ul>
              {Object.keys(h.unmatched_by_cadre).length > 0 ? (
                <p className={clsx("mt-2 text-sm", muted)}>Still waiting: {Object.entries(h.unmatched_by_cadre).map(([k, v]) => `${v} ${k}`).join(", ")}</p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Judges({ token, slug, busy, act, version }: Shared) {
  const { data: judges, error } = useLoad<JudgeSummary[]>(token, (api) => api.judges(slug), [slug, version]);
  const [issued, setIssued] = useState<{ name: string; token: string } | null>(null);
  const [form, setForm] = useState({ name: "", email: "", affiliation: "", expertise: "" });

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
      <form
        className={card}
        onSubmit={async (e) => {
          e.preventDefault();
          const r = (await act((api) => api.addJudge(slug, { ...form, affiliation: form.affiliation || null, expertise: form.expertise || null }), `${form.name} added.`)) as { access_token?: string } | undefined;
          if (r?.access_token) {
            setIssued({ name: form.name, token: r.access_token });
            setForm({ name: "", email: "", affiliation: "", expertise: "" });
          }
        }}
      >
        <h3 className={heading}>Add a judge</h3>
        <div className="mt-4 space-y-3">
          <Field label="Name" htmlFor="j-name"><input id="j-name" className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <Field label="Email" htmlFor="j-email"><input id="j-email" type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Field>
          <Field label="Institution or employer" htmlFor="j-aff" hint="Judges never score teams with a member from this institution.">
            <input id="j-aff" className={inputClass} value={form.affiliation} onChange={(e) => setForm({ ...form, affiliation: e.target.value })} />
          </Field>
          <Field label="Expertise" htmlFor="j-exp"><input id="j-exp" className={inputClass} value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} /></Field>
        </div>
        <button type="submit" className="btn-primary mt-4" disabled={busy}>Add judge</button>
      </form>
      <div className="space-y-4">
        {issued ? (
          <Notice tone="warning">
            Token for {issued.name} (shown once; send it privately, they sign in at /efc/judge): <code className="break-all font-mono">{issued.token}</code>{" "}
            <CopyButton value={issued.token} />
          </Notice>
        ) : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
        <div className={card}>
          <h3 className={heading}>Panel</h3>
          {judges && judges.length === 0 ? <p className={clsx("mt-2 text-sm", muted)}>No judges yet.</p> : null}
          <ul className="mt-3 space-y-2">
            {judges?.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#d6d6d1] px-3 py-2 text-sm dark:border-white/10">
                <span>
                  <span className="font-medium text-black dark:text-white">{j.name}</span>{" "}
                  <span className={muted}>{j.affiliation ?? "No affiliation"} · scored {j.teams_scored}/{j.competing_teams} · {j.vivas_recorded} vivas</span>
                </span>
                <button
                  type="button"
                  className={buttonSecondary}
                  disabled={busy}
                  onClick={async () => {
                    if (!window.confirm(`Issue a new token for ${j.name}? The old one stops working.`)) return;
                    const r = (await act((api) => api.reissueJudgeToken(j.id), "New judge token issued.")) as { access_token?: string } | undefined;
                    if (r?.access_token) setIssued({ name: j.name, token: r.access_token });
                  }}
                >
                  New token
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ResultsTab({ token, slug, edition, busy, act, version }: Shared & { edition: Edition }) {
  const { data, error } = useLoad<{ standings: StandingRow[] }>(token, (api) => api.standings(slug), [slug, version]);
  const pending = data?.standings.filter((r) => r.pending).length ?? 0;

  return (
    <div className="space-y-4">
      <div className={card}>
        <h3 className={heading}>Live standings</h3>
        <p className={clsx("mt-2 text-sm", muted)}>
          Every confirmed team, with the reasons any team cannot win a prize. Publishing freezes the awards, issues every
          certificate and completes the edition. It cannot be undone.
        </p>
        {edition.status === "judging" ? (
          <button
            type="button"
            className="btn-primary mt-4"
            disabled={busy || pending > 0}
            onClick={() =>
              window.confirm("Publish results now? Awards and certificates are final.") &&
              act((api) => api.publish(slug), (r) => {
                const x = r as { awards: number; certificates: number };
                return `Published: ${x.awards} awards, ${x.certificates} certificates.`;
              })
            }
          >
            Publish results
          </button>
        ) : null}
        {pending > 0 ? <p className={clsx("mt-2 text-sm", muted)}>{pending} team(s) still need more judges&apos; scores.</p> : null}
      </div>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {data ? (
        <div className={clsx(card, "overflow-x-auto")}>
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className={muted}>
              <tr>
                <th className="py-2 pr-2 font-medium">Rank</th>
                <th className="py-2 pr-2 font-medium">Team</th>
                <th className="py-2 pr-2 text-right font-medium">Total</th>
                <th className="py-2 pr-2 text-right font-medium">Function</th>
                <th className="py-2 pr-2 text-right font-medium">Collab</th>
                <th className="py-2 pr-2 text-right font-medium">Balance</th>
                <th className="py-2 pr-2 text-right font-medium">Judges</th>
                <th className="py-2 font-medium">Why not eligible</th>
              </tr>
            </thead>
            <tbody>
              {data.standings.map((r) => (
                <tr key={r.team_id} className="border-t border-[#d6d6d1] align-top dark:border-white/10">
                  <td className="py-2 pr-2 font-semibold text-black dark:text-white">{r.rank ?? "-"}</td>
                  <td className="py-2 pr-2 text-black dark:text-white">{r.name}</td>
                  <td className="py-2 pr-2 text-right font-semibold text-black dark:text-white">{r.total.toFixed(2)}</td>
                  <td className="py-2 pr-2 text-right">{r.criteria.functionality?.toFixed(2)}</td>
                  <td className="py-2 pr-2 text-right">{r.criteria.collaboration?.toFixed(2)}</td>
                  <td className="py-2 pr-2 text-right">{r.balance_index.toFixed(2)}</td>
                  <td className="py-2 pr-2 text-right">{r.judge_count}</td>
                  <td className={clsx("py-2 text-xs", muted)}>{r.eligible ? <Badge tone="good">eligible</Badge> : r.reasons.map((x) => x.message).join(" ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.standings.length === 0 ? <p className={clsx("mt-3 text-sm", muted)}>No confirmed teams.</p> : null}
        </div>
      ) : null}
    </div>
  );
}
