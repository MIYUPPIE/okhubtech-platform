"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { clsx } from "clsx";

import { cadreLabel, CADRE_KEYS, CHARTER, CONTRIBUTION_CATEGORIES, DEFAULT_RULES, naira, STATUS_LABELS } from "@/lib/efc";
import {
  clearToken,
  type Contribution,
  type Edition,
  EfcApiError,
  getEdition,
  type Me,
  readToken,
  saveToken,
  student,
  type Team,
} from "@/lib/efc-api";

import { Badge, buttonDanger, buttonSecondary, card, CopyButton, errorMessage, Field, heading, inputClass, kicker, Meter, muted, Notice, Spinner, TokenSignIn } from "./ui";

type Api = ReturnType<typeof student>;

export default function StudentDashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [edition, setEdition] = useState<Edition | null>(null);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const load = useCallback(async (t: string) => {
    const api = student(t);
    const data = await api.me();
    setMe(data);
    if (data.team && ["building", "judging", "completed"].includes(data.edition.status)) {
      setContributions(await api.contributions().catch(() => []));
    } else {
      setContributions([]);
    }
    getEdition(data.edition.slug).then(setEdition).catch(() => setEdition(null));
    return data;
  }, []);

  useEffect(() => {
    const saved = readToken("student");
    setToken(saved);
    setReady(true);
    if (saved) {
      load(saved).catch((err) => {
        if (err instanceof EfcApiError && err.status === 401) {
          clearToken("student");
          setToken(null);
        }
        setSignInError(errorMessage(err));
      });
    }
  }, [load]);

  async function signIn(t: string) {
    setBusy(true);
    setSignInError(null);
    try {
      await load(t);
      saveToken("student", t);
      setToken(t);
    } catch (err) {
      setSignInError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  /** Runs an action, shows its outcome, and reloads the dashboard. */
  async function act(action: (api: Api) => Promise<unknown>, success: string): Promise<boolean> {
    if (!token) return false;
    setBusy(true);
    setFlash(null);
    try {
      await action(student(token));
      setFlash({ tone: "success", text: success });
      await load(token);
      return true;
    } catch (err) {
      setFlash({ tone: "error", text: errorMessage(err) });
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <Spinner />;

  if (!token || !me) {
    if (token && !signInError) return <Spinner label="Loading your dashboard" />;
    return (
      <TokenSignIn
        title="Sign in to your dashboard"
        description="Paste the access token you were given when you registered. It starts with efcp_."
        placeholder="efcp_..."
        onSubmit={signIn}
        busy={busy}
        error={signInError}
        footer={
          <>
            Not registered yet? <Link href="/efc/register/" className="font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white">Register here</Link>. Lost your
            token? Ask the organisers to reissue it.
          </>
        }
      />
    );
  }

  const p = me.participant;
  const status = me.edition.status;
  const forming = status === "registration" || status === "team_formation";
  const team = me.team;

  return (
    <div className="space-y-6">
      <div className={clsx(card, "flex flex-wrap items-start justify-between gap-4")}>
        <div>
          <p className={kicker}>{me.edition.name} · {STATUS_LABELS[status] ?? status}</p>
          <h2 className={clsx(heading, "mt-2 text-2xl")}>{p.full_name}</h2>
          <p className={clsx("mt-1 text-sm", muted)}>
            {cadreLabel(p.cadre)} · {p.institution_name}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone={p.verification_status === "verified" ? "good" : p.verification_status === "rejected" ? "bad" : "neutral"}>
              {p.verification_status === "verified" ? "Student status verified" : p.verification_status === "rejected" ? "Verification declined" : "Verification pending"}
            </Badge>
            <Badge tone={p.charter_accepted_at ? "good" : "neutral"}>{p.charter_accepted_at ? "Charter signed" : "Charter not signed"}</Badge>
          </div>
        </div>
        <button
          type="button"
          className={buttonSecondary}
          onClick={() => {
            clearToken("student");
            setToken(null);
            setMe(null);
          }}
        >
          Sign out
        </button>
      </div>

      {flash ? <Notice tone={flash.tone}>{flash.text}</Notice> : null}

      {me.next_steps.length > 0 ? (
        <div className={card}>
          <h3 className={heading}>What to do next</h3>
          <ol className="mt-3 space-y-2">
            {me.next_steps.map((s) => (
              <li key={s.code + s.message} className="flex gap-3 text-sm text-black dark:text-white">
                <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0e0e0e] dark:bg-white" />
                {s.message}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {!p.charter_accepted_at && p.verification_status !== "rejected" ? (
        <div className={card}>
          <h3 className={heading}>The team charter</h3>
          <ol className={clsx("mt-3 list-decimal space-y-1.5 pl-5 text-sm", muted)}>
            {CHARTER.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <button type="button" className="btn-primary mt-5" disabled={busy} onClick={() => act((api) => api.acceptCharter(), "Charter signed.")}>
            I agree and sign
          </button>
        </div>
      ) : null}

      {!team && forming && p.verification_status !== "rejected" ? (
        <NoTeam edition={edition} matching={p.matching_opt_in} busy={busy} act={act} />
      ) : null}

      {team ? (
        <TeamPanel team={team} me={me} forming={forming} busy={busy} act={act} contributions={contributions} />
      ) : null}

      {me.certificates.length > 0 ? (
        <div className={card}>
          <h3 className={heading}>Your certificates</h3>
          <ul className="mt-3 space-y-2">
            {me.certificates.map((c) => (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d6d6d1] px-4 py-3 dark:border-white/10">
                <span className="text-sm text-black dark:text-white">
                  {c.award ?? (c.kind === "completion" ? "Certificate of completion" : "Certificate of participation")}
                  <span className={clsx("block font-mono text-xs", muted)}>{c.code}</span>
                </span>
                <Link href={`/efc/verify/?code=${encodeURIComponent(c.code)}`} className={buttonSecondary}>
                  View
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

type Act = (action: (api: Api) => Promise<unknown>, success: string) => Promise<boolean>;

function NoTeam({ edition, matching, busy, act }: { edition: Edition | null; matching: boolean; busy: boolean; act: Act }) {
  const [name, setName] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const challenges = edition?.challenges ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form
        className={card}
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          if (await act((api) => api.createTeam(name.trim(), challenge ? Number(challenge) : null), "Team created. Share the invite code with your teammates.")) setName("");
        }}
      >
        <h3 className={heading}>Create a team</h3>
        <p className={clsx("mt-1 text-sm", muted)}>You get an invite code to share with the other three.</p>
        <Field label="Team name" htmlFor="team-name" className="mt-4">
          <input id="team-name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} minLength={3} maxLength={60} required disabled={busy} />
        </Field>
        {challenges.length > 1 ? (
          <Field label="Challenge" htmlFor="team-challenge" className="mt-3">
            <select id="team-challenge" className={inputClass} value={challenge} onChange={(e) => setChallenge(e.target.value)} disabled={busy}>
              <option value="">Use my preference</option>
              {challenges.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </Field>
        ) : null}
        <button type="submit" className="btn-primary mt-4" disabled={busy}>Create team</button>
      </form>

      <form
        className={card}
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          if (await act((api) => api.joinTeam(code.trim()), "You joined the team.")) setCode("");
        }}
      >
        <h3 className={heading}>Join with a code</h3>
        <p className={clsx("mt-1 text-sm", muted)}>Ask the team for its 8-character invite code.</p>
        <Field label="Invite code" htmlFor="team-code" className="mt-4">
          <input id="team-code" className={clsx(inputClass, "font-mono uppercase tracking-widest")} value={code} onChange={(e) => setCode(e.target.value)} maxLength={12} required disabled={busy} autoComplete="off" />
        </Field>
        <button type="submit" className="btn-primary mt-4" disabled={busy}>Join team</button>
      </form>

      <div className={card}>
        <h3 className={heading}>Matching pool</h3>
        <p className={clsx("mt-1 text-sm", muted)}>
          {matching
            ? "You are in the pool. Organisers form balanced teams when team formation starts. Verified students only."
            : "No team? Join the pool and we will place you with one student from each other cadre."}
        </p>
        <button
          type="button"
          className={clsx(matching ? buttonSecondary : "btn-primary", "mt-4")}
          disabled={busy}
          onClick={() => act((api) => api.setMatching(!matching), matching ? "You left the matching pool." : "You joined the matching pool.")}
        >
          {matching ? "Leave the pool" : "Join the pool"}
        </button>
      </div>
    </div>
  );
}

function TeamPanel({ team, me, forming, busy, act, contributions }: { team: Team; me: Me; forming: boolean; busy: boolean; act: Act; contributions: Contribution[] }) {
  const status = me.edition.status;
  const active = team.status === "forming" || team.status === "confirmed";
  const building = status === "building" && active;
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(team.name);

  return (
    <>
      <div className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className={kicker}>Your team</p>
            {renaming ? (
              <form
                className="mt-2 flex flex-wrap gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await act((api) => api.renameTeam(newName.trim()), "Team renamed.")) setRenaming(false);
                }}
              >
                <label htmlFor="team-rename" className="sr-only">Team name</label>
                <input id="team-rename" className={clsx(inputClass, "w-64")} value={newName} onChange={(e) => setNewName(e.target.value)} minLength={3} maxLength={60} required />
                <button className="btn-primary" type="submit" disabled={busy}>Save</button>
                <button className={buttonSecondary} type="button" onClick={() => setRenaming(false)}>Cancel</button>
              </form>
            ) : (
              <h3 className="mt-2 font-display text-2xl font-semibold text-black dark:text-white">
                {team.name}{" "}
                {forming ? (
                  <button type="button" className="text-sm font-normal font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white" onClick={() => setRenaming(true)}>
                    rename
                  </button>
                ) : null}
              </h3>
            )}
            <p className={clsx("mt-1 text-sm", muted)}>
              {team.challenge.title} · {team.hub.name}
            </p>
          </div>
          <Badge tone={team.status === "confirmed" ? "good" : active ? "gold" : "bad"}>{team.status}</Badge>
        </div>

        {team.status_reason ? <div className="mt-4"><Notice tone="warning">{team.status_reason}</Notice></div> : null}

        {forming && team.open_seats.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#d6d6d1] bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.04] p-4">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Invite code</p>
              <p className="font-mono text-2xl font-bold tracking-[0.3em] text-black dark:text-white" data-testid="invite-code">{team.invite_code}</p>
            </div>
            <CopyButton value={team.invite_code} label="Copy code" />
            <p className={clsx("text-sm", muted)}>Still needed: {team.open_seats.map(cadreLabel).join(", ")}.</p>
          </div>
        ) : null}

        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CADRE_KEYS.map((seat) => {
            const m = team.members.find((x) => x.cadre === seat);
            return (
              <li key={seat} className={clsx("rounded-xl border p-4", m ? "border-[#d6d6d1] dark:border-white/10" : "border-dashed border-black/20 dark:border-white/20")}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{cadreLabel(seat)}</p>
                {m ? (
                  <>
                    <p className="mt-1 font-medium text-black dark:text-white">
                      {m.full_name}
                      {m.id === me.participant.id ? <span className={clsx("text-xs", muted)}> (you)</span> : null}
                    </p>
                    <p className={clsx("text-xs", muted)}>{m.institution_name}</p>
                    <p className={clsx("mt-2 text-xs", muted)}>
                      <a className="underline" href={`tel:${m.phone}`}>{m.phone}</a>
                      <br />
                      <a className="underline" href={`mailto:${m.email}`}>{m.email}</a>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {m.verification_status !== "verified" ? <Badge>unverified</Badge> : null}
                      {!m.charter_signed ? <Badge>charter pending</Badge> : null}
                      {status !== "registration" && status !== "team_formation" ? (
                        <Badge tone="gold">{m.verified_contributions} verified · {m.verified_hours}h</Badge>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <p className={clsx("mt-1 text-sm", muted)}>Open seat</p>
                )}
              </li>
            );
          })}
        </ul>

        {team.blockers.length > 0 && forming ? (
          <div className="mt-5">
            <p className="text-sm font-medium text-black dark:text-white">Before the team can compete:</p>
            <ul className={clsx("mt-2 list-disc space-y-1 pl-5 text-sm", muted)}>
              {team.blockers.map((b) => (
                <li key={b.code + b.message}>{b.message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {status === "building" || status === "judging" || status === "completed" ? (
          <div className="mt-5 max-w-md">
            <Meter value={team.balance_index} label="Team balance (1.00 means everyone's verified hours are equal)" />
          </div>
        ) : null}

        {forming ? (
          <button
            type="button"
            className={clsx(buttonDanger, "mt-5")}
            disabled={busy}
            onClick={() => {
              if (window.confirm("Leave this team? Your seat opens for someone else.")) void act((api) => api.leaveTeam(), "You left the team.");
            }}
          >
            Leave team
          </button>
        ) : null}
      </div>

      {building ? <BuildWork team={team} me={me} busy={busy} act={act} contributions={contributions} /> : null}
      {!building && contributions.length > 0 ? <ContributionList team={team} me={me} busy={busy} act={act} contributions={contributions} canVerify={false} /> : null}

      {status === "judging" && active ? (
        <Notice tone="info">
          Demo day: bring the prototype working. Every member explains and demonstrates their own contribution to the judges.
        </Notice>
      ) : null}
    </>
  );
}

function BuildWork({ team, me, busy, act, contributions }: { team: Team; me: Me; busy: boolean; act: Act; contributions: Contribution[] }) {
  const today = new Date().toISOString().slice(0, 10);
  const blank = { category: "", title: "", description: "", evidence_url: "", hours: "", worked_on: today };
  const [entry, setEntry] = useState(blank);
  const [milestone, setMilestone] = useState<Record<string, { evidence_url: string; notes: string }>>({});
  const fs = team.final_submission;
  const [final, setFinal] = useState({
    final_summary: fs.summary ?? "",
    bom_cost_ngn: fs.bom_cost_ngn?.toString() ?? "",
    local_content_percent: fs.local_content_percent?.toString() ?? "",
    demo_video_url: fs.demo_video_url ?? "",
    repository_url: fs.repository_url ?? "",
  });
  const cap = team.challenge.budget_cap_ngn;

  return (
    <>
      <form
        className={card}
        onSubmit={async (e) => {
          e.preventDefault();
          if (await act((api) => api.logContribution({ ...entry, hours: Number(entry.hours) }), "Logged. Ask a teammate to verify it.")) setEntry(blank);
        }}
      >
        <h3 className={heading}>Log your work</h3>
        <p className={clsx("mt-1 text-sm", muted)}>
          Log each session you work on the build. A teammate verifies it. You need {DEFAULT_RULES.min_verified_contributions} verified entries.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="What kind of work" htmlFor="c-category">
            <select id="c-category" className={inputClass} value={entry.category} onChange={(e) => setEntry({ ...entry, category: e.target.value })} required disabled={busy}>
              <option value="">Select...</option>
              {Object.entries(CONTRIBUTION_CATEGORIES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Title" htmlFor="c-title">
            <input id="c-title" className={inputClass} value={entry.title} onChange={(e) => setEntry({ ...entry, title: e.target.value })} minLength={3} maxLength={120} required disabled={busy} placeholder="e.g. Welded the conveyor frame" />
          </Field>
          <Field label="What you did" htmlFor="c-description" className="sm:col-span-2" hint="At least 20 characters. Specific enough that a judge could ask you about it.">
            <textarea id="c-description" rows={3} className={inputClass} value={entry.description} onChange={(e) => setEntry({ ...entry, description: e.target.value })} minLength={20} maxLength={3000} required disabled={busy} />
          </Field>
          <Field label="Evidence link" htmlFor="c-evidence" hint="Photo, video, drawing or code.">
            <input id="c-evidence" type="url" className={inputClass} value={entry.evidence_url} onChange={(e) => setEntry({ ...entry, evidence_url: e.target.value })} required disabled={busy} placeholder="https://" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Hours" htmlFor="c-hours">
              <input id="c-hours" type="number" step="0.5" min={0.5} max={DEFAULT_RULES.max_hours_per_contribution} className={inputClass} value={entry.hours} onChange={(e) => setEntry({ ...entry, hours: e.target.value })} required disabled={busy} />
            </Field>
            <Field label="Date" htmlFor="c-date">
              <input id="c-date" type="date" max={today} className={inputClass} value={entry.worked_on} onChange={(e) => setEntry({ ...entry, worked_on: e.target.value })} required disabled={busy} />
            </Field>
          </div>
        </div>
        <button type="submit" className="btn-primary mt-4" disabled={busy}>Log work</button>
      </form>

      <ContributionList team={team} me={me} busy={busy} act={act} contributions={contributions} canVerify />

      <div className={card}>
        <h3 className={heading}>Milestones</h3>
        <ul className="mt-4 space-y-4">
          {team.milestones.map((m) => {
            const s = m.submission;
            const draft = milestone[m.key] ?? { evidence_url: "", notes: "" };
            const open = !s || s.review_status === "revision_requested";
            return (
              <li key={m.key} className="rounded-xl border border-[#d6d6d1] p-4 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-black dark:text-white">Week {m.due_week}: {m.title}</p>
                  <Badge tone={s?.review_status === "accepted" ? "good" : s?.review_status === "revision_requested" ? "bad" : s ? "gold" : "neutral"}>
                    {s ? (s.review_status === "revision_requested" ? "revision requested" : s.review_status) : "not submitted"}
                  </Badge>
                </div>
                <ul className={clsx("mt-2 grid gap-1 text-xs sm:grid-cols-2", muted)}>
                  {CADRE_KEYS.map((k) => (
                    <li key={k}><span className="font-semibold">{cadreLabel(k)}:</span> {m.inputs[k]}</li>
                  ))}
                </ul>
                {s?.review_note ? <div className="mt-3"><Notice tone="warning">Organiser note: {s.review_note}</Notice></div> : null}
                {s && !open ? <p className={clsx("mt-2 text-xs", muted)}>Submitted: <a className="underline" href={s.evidence_url} target="_blank" rel="noreferrer">evidence</a></p> : null}
                {open || s?.review_status === "pending" ? (
                  <form
                    className="mt-3 flex flex-wrap gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const ok = await act((api) => api.submitMilestone(m.key, { evidence_url: draft.evidence_url, notes: draft.notes || undefined }), `${m.title} submitted for review.`);
                      if (ok) setMilestone({ ...milestone, [m.key]: { evidence_url: "", notes: "" } });
                    }}
                  >
                    <label htmlFor={`m-${m.key}`} className="sr-only">Evidence link for {m.title}</label>
                    <input id={`m-${m.key}`} type="url" required className={clsx(inputClass, "min-w-0 flex-1")} placeholder="Link to the milestone pack (https://)" value={draft.evidence_url} onChange={(e) => setMilestone({ ...milestone, [m.key]: { ...draft, evidence_url: e.target.value } })} disabled={busy} />
                    <label htmlFor={`mn-${m.key}`} className="sr-only">Notes for {m.title}</label>
                    <input id={`mn-${m.key}`} className={clsx(inputClass, "min-w-0 flex-1")} placeholder="Notes (optional)" value={draft.notes} onChange={(e) => setMilestone({ ...milestone, [m.key]: { ...draft, notes: e.target.value } })} disabled={busy} />
                    <button type="submit" className="btn-primary" disabled={busy}>{s ? "Resubmit" : "Submit"}</button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      <form
        className={card}
        onSubmit={(e) => {
          e.preventDefault();
          void act(
            (api) =>
              api.finalSubmission({
                final_summary: final.final_summary,
                bom_cost_ngn: Number(final.bom_cost_ngn),
                local_content_percent: Number(final.local_content_percent),
                demo_video_url: final.demo_video_url,
                repository_url: final.repository_url || null,
              }),
            "Final submission saved. You can update it until the build phase ends.",
          );
        }}
      >
        <h3 className={heading}>Final submission</h3>
        <p className={clsx("mt-1 text-sm", muted)}>
          {fs.submitted_at ? `Last saved ${new Date(fs.submitted_at).toLocaleString("en-GB")}. Saving again replaces it.` : "Due before the build phase ends. Any member can submit it."}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Summary" htmlFor="f-summary" className="sm:col-span-2" hint="The problem, what you built, how it works, and what each cadre did. At least 100 characters.">
            <textarea id="f-summary" rows={6} className={inputClass} value={final.final_summary} onChange={(e) => setFinal({ ...final, final_summary: e.target.value })} minLength={100} maxLength={8000} required disabled={busy} />
          </Field>
          <Field label="Bill of materials cost (₦)" htmlFor="f-bom" hint={`Challenge budget: ${naira(cap)}`}>
            <input id="f-bom" type="number" min={0} className={inputClass} value={final.bom_cost_ngn} onChange={(e) => setFinal({ ...final, bom_cost_ngn: e.target.value })} required disabled={busy} />
          </Field>
          <Field label="Local content (%)" htmlFor="f-local" hint="Share of the cost sourced or fabricated in Nigeria.">
            <input id="f-local" type="number" min={0} max={100} className={inputClass} value={final.local_content_percent} onChange={(e) => setFinal({ ...final, local_content_percent: e.target.value })} required disabled={busy} />
          </Field>
          <Field label="Demo video link" htmlFor="f-video">
            <input id="f-video" type="url" className={inputClass} value={final.demo_video_url} onChange={(e) => setFinal({ ...final, demo_video_url: e.target.value })} required disabled={busy} placeholder="https://" />
          </Field>
          <Field label="Code or design files (optional)" htmlFor="f-repo">
            <input id="f-repo" type="url" className={inputClass} value={final.repository_url} onChange={(e) => setFinal({ ...final, repository_url: e.target.value })} disabled={busy} placeholder="https://" />
          </Field>
        </div>
        {cap !== null && final.bom_cost_ngn !== "" && Number(final.bom_cost_ngn) > cap ? (
          <div className="mt-4"><Notice tone="warning">This is above the challenge budget. A team over budget cannot win a prize.</Notice></div>
        ) : null}
        <button type="submit" className="btn-primary mt-4" disabled={busy}>{fs.submitted_at ? "Update final submission" : "Submit final"}</button>
      </form>
    </>
  );
}

function ContributionList({ team, me, busy, act, contributions, canVerify }: { team: Team; me: Me; busy: boolean; act: Act; contributions: Contribution[]; canVerify: boolean }) {
  const names = new Map(team.members.map((m) => [m.id, `${m.full_name} (${cadreLabel(m.cadre)})`]));
  const waiting = contributions.filter((c) => !c.verified_at && c.participant_id !== me.participant.id);
  const ordered = [...waiting, ...contributions.filter((c) => !waiting.includes(c)).reverse()];

  return (
    <div className={card}>
      <h3 className={heading}>Team work log</h3>
      {contributions.length === 0 ? <p className={clsx("mt-2 text-sm", muted)}>Nothing logged yet.</p> : null}
      <ul className="mt-4 space-y-3">
        {ordered.map((c) => {
          const mine = c.participant_id === me.participant.id;
          return (
            <li key={c.id} className="rounded-xl border border-[#d6d6d1] p-4 dark:border-white/10">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-black dark:text-white">{c.title}</p>
                  <p className={clsx("text-xs", muted)}>
                    {names.get(c.participant_id) ?? "Former member"} · {CONTRIBUTION_CATEGORIES[c.category] ?? c.category} · {c.hours}h · {c.worked_on}
                  </p>
                </div>
                {c.verified_at ? (
                  <Badge tone="good">verified by {names.get(c.verified_by_participant_id ?? 0)?.split(" (")[0] ?? "teammate"}</Badge>
                ) : canVerify && !mine ? (
                  <button type="button" className={buttonSecondary} disabled={busy} onClick={() => act((api) => api.verifyContribution(c.id), "Verified.")}>
                    Verify
                  </button>
                ) : (
                  <Badge>{mine ? "waiting for a teammate" : "unverified"}</Badge>
                )}
              </div>
              <p className={clsx("mt-2 text-sm", muted)}>{c.description}</p>
              <a href={c.evidence_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white">
                Evidence
              </a>
            </li>
          );
        })}
      </ul>
      {canVerify && waiting.length > 0 ? (
        <p className={clsx("mt-3 text-xs", muted)}>Only verify work you saw or checked. False verification can disqualify the team.</p>
      ) : null}
    </div>
  );
}
