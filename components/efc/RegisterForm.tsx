"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { clsx } from "clsx";

import { ageOn, CADRES, type CadreKey, INSTITUTION_TYPES, institutionTypesFor, needsGuardian, programmesFor, STUDY_STATUSES } from "@/lib/efc";
import { type Edition, EfcApiError, getCurrentEdition, register, saveToken } from "@/lib/efc-api";

import { card, CopyButton, Field, heading, inputClass, kicker, muted, Notice, Spinner } from "./ui";

type Form = {
  cadre: CadreKey | "";
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  state_of_residence: string;
  programme: string;
  institution_type: string;
  institution_name: string;
  course_of_study: string;
  level: string;
  study_status: string;
  completion_year: string;
  proof_of_study_url: string;
  hub_id: string;
  preferred_challenge_id: string;
  guardian_name: string;
  guardian_phone: string;
  guardian_consent: boolean;
  skills: string;
  motivation: string;
  matching_opt_in: boolean;
};

const EMPTY: Form = {
  cadre: "",
  full_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  state_of_residence: "Oyo",
  programme: "",
  institution_type: "",
  institution_name: "",
  course_of_study: "",
  level: "",
  study_status: "current_student",
  completion_year: "",
  proof_of_study_url: "",
  hub_id: "",
  preferred_challenge_id: "",
  guardian_name: "",
  guardian_phone: "",
  guardian_consent: false,
  skills: "",
  motivation: "",
  matching_opt_in: true,
};

/** The request body the API expects. Pure, exported for the gate tests. */
export function toPayload(f: Form, guardianNeeded: boolean): Record<string, unknown> {
  return {
    cadre: f.cadre,
    full_name: f.full_name.trim(),
    email: f.email.trim(),
    phone: f.phone.trim(),
    date_of_birth: f.date_of_birth,
    gender: f.gender || null,
    state_of_residence: f.state_of_residence.trim(),
    programme: f.programme,
    institution_type: f.institution_type,
    institution_name: f.institution_name.trim(),
    course_of_study: f.course_of_study.trim(),
    level: f.level.trim(),
    study_status: f.study_status,
    completion_year: f.completion_year ? Number(f.completion_year) : null,
    proof_of_study_url: f.proof_of_study_url.trim(),
    hub_id: f.hub_id ? Number(f.hub_id) : null,
    preferred_challenge_id: f.preferred_challenge_id ? Number(f.preferred_challenge_id) : null,
    guardian_name: guardianNeeded ? f.guardian_name.trim() : null,
    guardian_phone: guardianNeeded ? f.guardian_phone.trim() : null,
    guardian_consent: guardianNeeded ? f.guardian_consent : false,
    skills: f.skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12),
    motivation: f.motivation.trim() || null,
    matching_opt_in: f.matching_opt_in,
  };
}

export default function RegisterForm() {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ token: string; name: string } | null>(null);

  useEffect(() => {
    getCurrentEdition()
      .then((e) => {
        setEdition(e);
        setF((prev) => ({
          ...prev,
          hub_id: e.hubs.length === 1 ? String(e.hubs[0]!.id) : prev.hub_id,
          preferred_challenge_id: e.challenges.length === 1 ? String(e.challenges[0]!.id) : prev.preferred_challenge_id,
        }));
      })
      .catch((err) =>
        setLoadError(err instanceof EfcApiError && err.status === 404 ? "No edition is open yet. Registration dates will be announced on the competition page." : "We could not reach the competition server. Try again shortly."),
      );
  }, []);

  const asOf = useMemo(() => (edition?.schedule.build_starts_at ? new Date(edition.schedule.build_starts_at) : new Date()), [edition]);
  const guardianUnder = edition?.rules.guardian_consent_under ?? 18;
  const guardianNeeded = needsGuardian(f.date_of_birth, guardianUnder, asOf);
  const age = ageOn(f.date_of_birth, asOf);
  const programmes = f.cadre ? programmesFor(f.cadre) : [];
  const institutionTypes = f.programme ? institutionTypesFor(f.programme) : [];

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setF((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "cadre") {
        next.programme = "";
        next.institution_type = "";
        if (value !== "craftsman" && next.study_status === "apprentice") next.study_status = "current_student";
      }
      if (key === "programme") {
        const types = institutionTypesFor(String(value));
        next.institution_type = types.length === 1 ? types[0]! : types.includes(next.institution_type) ? next.institution_type : "";
        if (value === "apprenticeship") next.study_status = "apprentice";
      }
      return next;
    });
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!edition) return;
    if (!f.cadre) {
      setErrors({ cadre: "Choose the seat your programme leads to." });
      return;
    }
    setBusy(true);
    setFormError(null);
    setErrors({});
    try {
      const result = await register(edition.slug, toPayload(f, guardianNeeded));
      saveToken("student", result.access_token);
      setDone({ token: result.access_token, name: result.participant.full_name });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof EfcApiError && Object.keys(err.fields).length > 0) {
        setErrors(err.fields);
        setFormError("Some details need fixing. They are marked below.");
        const first = Object.keys(err.fields)[0];
        document.getElementById(`reg-${first}`)?.focus();
      } else {
        setFormError(err instanceof Error ? err.message : "Registration failed.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (loadError) return <Notice tone="warning">{loadError}</Notice>;
  if (!edition) return <Spinner label="Loading the registration form" />;

  if (done) {
    return (
      <div className={clsx(card, "mx-auto max-w-2xl")}>
        <p className={kicker}>Registered</p>
        <h2 className={clsx(heading, "mt-2 text-2xl")}>Welcome to the family, {done.name.split(" ")[0]}.</h2>
        <p className={clsx("mt-3 text-sm", muted)}>
          This is your access token. It is how you sign in to your dashboard. We show it only once, so copy it somewhere
          safe now. It is also saved on this device.
        </p>
        <div className="mt-4 rounded-xl border border-[#d6d6d1] bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.04] p-4">
          <code className="block break-all font-mono text-sm text-black dark:text-white" data-testid="efc-token">
            {done.token}
          </code>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <CopyButton value={done.token} label="Copy token" />
          <Link href="/efc/dashboard/" className="btn-primary">
            Go to my dashboard
          </Link>
        </div>
        <div className="mt-5">
          <Notice tone="info">
            Next: organisers check your proof of study. Meanwhile, sign the team charter and create or join a team from
            your dashboard.
          </Notice>
        </div>
      </div>
    );
  }

  if (!edition.registration_open) {
    return (
      <Notice tone="warning">
        Registration for {edition.name} is closed. If you already registered,{" "}
        <Link href="/efc/dashboard/" className="underline">
          sign in to your dashboard
        </Link>
        .
      </Notice>
    );
  }

  const err = (k: string) => errors[k];
  const input = (k: keyof Form) => ({
    id: `reg-${k}`,
    name: k,
    value: String(f[k]),
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `reg-${k}-error` : undefined,
    disabled: busy,
  });
  const year = new Date().getFullYear();

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {formError ? <Notice tone="error">{formError}</Notice> : null}

      <fieldset className={card}>
        <legend className={clsx(heading, "px-1")}>1. Your seat</legend>
        <p className={clsx("mt-1 text-sm", muted)}>Pick the cadre your programme trains you for.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-label="Cadre">
          {CADRES.map((c) => {
            const active = f.cadre === c.key;
            const needed = edition.most_needed_cadres.includes(c.key);
            return (
              <button
                type="button"
                key={c.key}
                role="radio"
                aria-checked={active}
                id={c.key === "engineer" ? "reg-cadre" : undefined}
                onClick={() => set("cadre", c.key)}
                className={clsx(
                  "rounded-xl border p-4 text-left transition",
                  active ? "border-[#0e0e0e] bg-black/[0.03] dark:border-white dark:bg-white/[0.06]" : "border-[#d6d6d1] hover:border-black/30 dark:border-white/15 dark:hover:border-white/40",
                )}
              >
                <span className="block font-display font-semibold text-black dark:text-white">{c.label}</span>
                <span className="block text-xs text-black/60 dark:text-white/60">{c.responsibility}</span>
                <span className={clsx("mt-2 block text-xs", muted)}>{c.learning}</span>
                {needed ? <span className="mt-2 inline-block rounded-full bg-[#0e0e0e] px-2 py-0.5 text-xs font-semibold text-white dark:bg-white dark:text-[#0e0e0e]">Most needed</span> : null}
              </button>
            );
          })}
        </div>
        {err("cadre") ? <p className="mt-2 text-xs font-medium text-red-700 dark:text-red-400" role="alert">{err("cadre")}</p> : null}
      </fieldset>

      <fieldset className={clsx(card, "grid gap-5 sm:grid-cols-2")} disabled={!f.cadre}>
        <legend className={clsx(heading, "px-1")}>2. Where you study</legend>
        <Field label="Programme" htmlFor="reg-programme" error={err("programme")} hint={!f.cadre ? "Choose your seat first." : undefined}>
          <select {...input("programme")} className={inputClass} onChange={(e) => set("programme", e.target.value)} required>
            <option value="">Select...</option>
            {programmes.map((p) => (
              <option key={p.key} value={p.key}>{p.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Type of institution" htmlFor="reg-institution_type" error={err("institution_type")}>
          <select {...input("institution_type")} className={inputClass} onChange={(e) => set("institution_type", e.target.value)} required>
            <option value="">Select...</option>
            {institutionTypes.map((t) => (
              <option key={t} value={t}>{INSTITUTION_TYPES[t] ?? t}</option>
            ))}
          </select>
        </Field>
        <Field label="Institution or workshop name" htmlFor="reg-institution_name" error={err("institution_name")} className="sm:col-span-2">
          <input {...input("institution_name")} className={inputClass} placeholder="e.g. Government Technical College, Ibadan" onChange={(e) => set("institution_name", e.target.value)} required />
        </Field>
        <Field label="Course or trade" htmlFor="reg-course_of_study" error={err("course_of_study")}>
          <input {...input("course_of_study")} className={inputClass} placeholder="e.g. Fabrication and Welding" onChange={(e) => set("course_of_study", e.target.value)} required />
        </Field>
        <Field label="Level or year" htmlFor="reg-level" error={err("level")}>
          <input {...input("level")} className={inputClass} placeholder="e.g. 300L, ND2, NTC3" onChange={(e) => set("level", e.target.value)} required />
        </Field>
        <Field label="Study status" htmlFor="reg-study_status" error={err("study_status")}>
          <select {...input("study_status")} className={inputClass} onChange={(e) => set("study_status", e.target.value)}>
            {Object.entries(STUDY_STATUSES)
              .filter(([k]) => k !== "apprentice" || f.cadre === "craftsman")
              .map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
          </select>
        </Field>
        <Field
          label={f.study_status === "recent_graduate" ? "Year you finished" : "Year you expect to finish"}
          htmlFor="reg-completion_year"
          error={err("completion_year")}
          hint={f.study_status === "apprentice" ? "Optional for apprentices." : undefined}
        >
          <input {...input("completion_year")} type="number" inputMode="numeric" min={year - 1} max={year + 8} className={inputClass} onChange={(e) => set("completion_year", e.target.value)} />
        </Field>
        <Field
          label="Proof of study (link)"
          htmlFor="reg-proof_of_study_url"
          error={err("proof_of_study_url")}
          className="sm:col-span-2"
          hint="A link to a photo of your student ID, admission letter, NABTEB slip or apprenticeship letter (Google Drive, Dropbox or similar, shared so anyone with the link can view)."
        >
          <input {...input("proof_of_study_url")} type="url" inputMode="url" className={inputClass} placeholder="https://" onChange={(e) => set("proof_of_study_url", e.target.value)} required />
        </Field>
      </fieldset>

      <fieldset className={clsx(card, "grid gap-5 sm:grid-cols-2")}>
        <legend className={clsx(heading, "px-1")}>3. About you</legend>
        <Field label="Full name" htmlFor="reg-full_name" error={err("full_name")} className="sm:col-span-2" hint="As it should appear on your certificate.">
          <input {...input("full_name")} autoComplete="name" className={inputClass} onChange={(e) => set("full_name", e.target.value)} required />
        </Field>
        <Field label="Email" htmlFor="reg-email" error={err("email")}>
          <input {...input("email")} type="email" autoComplete="email" className={inputClass} onChange={(e) => set("email", e.target.value)} required />
        </Field>
        <Field label="Phone (WhatsApp)" htmlFor="reg-phone" error={err("phone")}>
          <input {...input("phone")} type="tel" autoComplete="tel" className={inputClass} placeholder="0803 000 0000" onChange={(e) => set("phone", e.target.value)} required />
        </Field>
        <Field label="Date of birth" htmlFor="reg-date_of_birth" error={err("date_of_birth")} hint={age !== null ? `You will be ${age} when building starts.` : undefined}>
          <input {...input("date_of_birth")} type="date" className={inputClass} onChange={(e) => set("date_of_birth", e.target.value)} required />
        </Field>
        <Field label="Gender (optional)" htmlFor="reg-gender" error={err("gender")}>
          <select {...input("gender")} className={inputClass} onChange={(e) => set("gender", e.target.value)}>
            <option value="">Prefer not to say</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </Field>
        <Field label="State you live in" htmlFor="reg-state_of_residence" error={err("state_of_residence")}>
          <input {...input("state_of_residence")} className={inputClass} onChange={(e) => set("state_of_residence", e.target.value)} required />
        </Field>
        <Field label="Skills (optional)" htmlFor="reg-skills" error={err("skills")} hint="Separate with commas: welding, Arduino, AutoCAD...">
          <input {...input("skills")} className={inputClass} onChange={(e) => set("skills", e.target.value)} />
        </Field>

        {guardianNeeded ? (
          <div className="grid gap-5 rounded-xl border border-[#d6d6d1] bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.04] p-4 sm:col-span-2 sm:grid-cols-2">
            <p className="text-sm text-black dark:text-white sm:col-span-2">
              You are under {guardianUnder}, so a parent or guardian needs to agree to you taking part.
            </p>
            <Field label="Parent or guardian's name" htmlFor="reg-guardian_name" error={err("guardian_name")}>
              <input {...input("guardian_name")} className={inputClass} onChange={(e) => set("guardian_name", e.target.value)} required />
            </Field>
            <Field label="Their phone" htmlFor="reg-guardian_phone" error={err("guardian_phone")}>
              <input {...input("guardian_phone")} type="tel" className={inputClass} onChange={(e) => set("guardian_phone", e.target.value)} required />
            </Field>
            <label className="flex items-start gap-3 text-sm text-black dark:text-white sm:col-span-2">
              <input id="reg-guardian_consent" type="checkbox" className="mt-1 h-4 w-4 accent-[#0e0e0e] dark:accent-white" checked={f.guardian_consent} onChange={(e) => set("guardian_consent", e.target.checked)} disabled={busy} />
              <span>My parent or guardian has agreed to me taking part, including building at the hub and travelling to demo day.</span>
            </label>
            {err("guardian_consent") ? <p className="text-xs font-medium text-red-700 dark:text-red-400 sm:col-span-2" role="alert">{err("guardian_consent")}</p> : null}
          </div>
        ) : null}
      </fieldset>

      <fieldset className={clsx(card, "grid gap-5 sm:grid-cols-2")}>
        <legend className={clsx(heading, "px-1")}>4. Where you will build</legend>
        <Field label="Build hub" htmlFor="reg-hub_id" error={err("hub_id")} hint="Your team meets and builds here every week.">
          <select {...input("hub_id")} className={inputClass} onChange={(e) => set("hub_id", e.target.value)} required>
            <option value="">Select...</option>
            {edition.hubs.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}, {h.city}{h.team_places_left === 0 ? " (no new teams: join an existing one)" : ""}
              </option>
            ))}
          </select>
        </Field>
        {edition.challenges.length > 1 ? (
          <Field label="Challenge you prefer" htmlFor="reg-preferred_challenge_id" error={err("preferred_challenge_id")}>
            <select {...input("preferred_challenge_id")} className={inputClass} onChange={(e) => set("preferred_challenge_id", e.target.value)}>
              <option value="">No preference</option>
              {edition.challenges.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field label="Why do you want to take part? (optional)" htmlFor="reg-motivation" error={err("motivation")} className="sm:col-span-2">
          <textarea {...input("motivation")} rows={3} maxLength={2000} className={inputClass} onChange={(e) => set("motivation", e.target.value)} />
        </Field>
        <label className="flex items-start gap-3 text-sm text-black dark:text-white sm:col-span-2">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#0e0e0e] dark:accent-white" checked={f.matching_opt_in} onChange={(e) => set("matching_opt_in", e.target.checked)} disabled={busy} />
          <span>
            Place me in a team if I do not have one.{" "}
            <span className={muted}>Untick this if you will create a team or already have an invite code.</span>
          </span>
        </label>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? "Registering..." : "Register"}
        </button>
        <p className={clsx("text-xs", muted)}>We use your details only to run the competition. Your phone and email are shared only with your own teammates.</p>
      </div>
    </form>
  );
}
