/**
 * Typed client for the Engineering Family Challenge API (services/api,
 * routes under /api/v1/efc). Every call goes through `call()` with a literal
 * method and path, so scripts/verify-efc.mjs can check each one against
 * services/api/routes/api.php.
 */

import { PHP_API_URL } from "./php-api";

export class EfcApiError extends Error {
  readonly status: number;
  readonly rule: string | null;
  readonly fields: Record<string, string>;
  readonly context: unknown;

  constructor(status: number, message: string, rule: string | null, fields: Record<string, string>, context: unknown) {
    super(message);
    this.status = status;
    this.rule = rule;
    this.fields = fields;
    this.context = context;
  }
}

/** Turns a Laravel error body into one message per field. */
export function fieldErrors(payload: unknown): Record<string, string> {
  const errors = (payload as { errors?: Record<string, unknown> } | null)?.errors;
  if (!errors || typeof errors !== "object") return {};
  const out: Record<string, string> = {};
  for (const [field, value] of Object.entries(errors)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string") out[field] = first;
  }
  return out;
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function call<T>(method: Method, path: string, options: { token?: string | null; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let response: Response;
  try {
    const init: RequestInit = { method, headers };
    if (options.body !== undefined) init.body = JSON.stringify(options.body);
    response = await fetch(`${PHP_API_URL}/api/v1/efc${path}`, init);
  } catch {
    throw new EfcApiError(0, "Could not reach the competition server. Check your connection and try again.", "network", {}, null);
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const body = (payload ?? {}) as { message?: unknown; rule?: unknown; context?: unknown };
    const message =
      response.status === 401
        ? "That access token was not accepted. Check it and sign in again."
        : response.status === 429
          ? "Too many requests from this connection. Wait a minute and try again."
          : typeof body.message === "string" && response.status < 500
            ? body.message
            : "Something went wrong on the competition server. Try again shortly.";
    throw new EfcApiError(response.status, message, typeof body.rule === "string" ? body.rule : null, fieldErrors(payload), body.context ?? null);
  }
  return payload as T;
}

const q = encodeURIComponent;

// ---------------------------------------------------------------------------
// Types (shapes returned by app/Efc/Presenter.php)
// ---------------------------------------------------------------------------

export type Challenge = {
  id: number;
  slug: string;
  title: string;
  problem: string;
  brief: string;
  requirements: string[];
  sponsor_name: string | null;
  budget_cap_ngn: number | null;
};

export type Hub = {
  id: number;
  slug: string;
  name: string;
  city: string;
  state: string;
  address: string | null;
  team_capacity: number;
  team_places_left: number;
};

export type EditionMilestone = {
  key: string;
  title: string;
  due_week: number;
  inputs: Record<string, string>;
};

export type Edition = {
  slug: string;
  name: string;
  tagline: string;
  summary: string | null;
  status: string;
  registration_open: boolean;
  schedule: Record<"registration_opens_at" | "registration_closes_at" | "build_starts_at" | "demo_day_at" | "finale_at", string | null>;
  rules: Record<string, number> & { team_size: number };
  rubric: Record<string, { label: string; weight: number; guide: string }>;
  milestones: EditionMilestone[];
  charter: { version: string; terms: string[] };
  challenges: Challenge[];
  hubs: Hub[];
  registrations_by_cadre: Record<string, number>;
  most_needed_cadres: string[];
  results_published_at: string | null;
  id?: number;
};

export type Participant = {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  cadre: string;
  institution_name: string;
  institution_type: string;
  programme: string;
  course_of_study: string;
  level: string;
  hub_id: number;
  matching_opt_in: boolean;
  verification_status: "pending" | "verified" | "rejected";
  verification_note: string | null;
  charter_accepted_at: string | null;
  withdrawn: boolean;
  team_id: number | null;
  skills: string[];
  proof_of_study_url?: string;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  motivation?: string | null;
  registered_at?: string;
};

export type Teammate = {
  id: number;
  full_name: string;
  cadre: string;
  responsibility: string;
  institution_name: string;
  programme: string;
  level: string;
  skills: string[];
  email: string;
  phone: string;
  verification_status: string;
  charter_signed: boolean;
  verified_contributions: number;
  verified_hours: number;
};

export type MilestoneSubmission = {
  evidence_url: string;
  notes: string | null;
  submitted_at: string | null;
  review_status: "pending" | "accepted" | "revision_requested";
  review_note: string | null;
  reviewed_at: string | null;
};

export type Blocker = { code: string; message: string };

export type Team = {
  id: number;
  name: string;
  status: string;
  status_reason: string | null;
  formed_by: string;
  invite_code: string;
  contact_participant_id: number | null;
  challenge: Challenge;
  hub: { id: number; name: string; city: string };
  members: Teammate[];
  open_seats: string[];
  blockers: Blocker[];
  balance_index: number;
  milestones: (EditionMilestone & { submission: MilestoneSubmission | null })[];
  final_submission: {
    summary: string | null;
    bom_cost_ngn: number | null;
    local_content_percent: number | null;
    demo_video_url: string | null;
    repository_url: string | null;
    submitted_at: string | null;
  };
  working_demo: boolean | null;
  incubation_selected: boolean;
  contributions?: Contribution[];
};

export type Contribution = {
  id: number;
  participant_id: number;
  category: string;
  title: string;
  description: string;
  evidence_url: string;
  hours: number;
  worked_on: string | null;
  verified_by_participant_id: number | null;
  verified_at: string | null;
};

export type Certificate = {
  code: string;
  kind: "participation" | "completion" | "award";
  award: string | null;
  award_key: string | null;
  full_name: string;
  cadre: string;
  institution_name: string;
  team: string;
  edition: string;
  issued_at: string;
};

export type Me = {
  participant: Participant;
  edition: { slug: string; name: string; status: string };
  team: Team | null;
  next_steps: Blocker[];
  certificates: Certificate[];
};

export type Results = {
  edition: string;
  published_at: string | null;
  awards: { award_key: string; award: string; team: string; participant: string | null; cadre: string | null }[];
  standings: {
    rank: number | null;
    team_id: number;
    name: string;
    total: number;
    criteria: Record<string, number>;
    balance_index: number;
    eligible: boolean;
    members: { full_name: string; cadre: string }[];
  }[];
};

export type JudgeTeam = {
  id: number;
  name: string;
  challenge: string;
  conflict_of_interest: boolean;
  scored: boolean;
  /** This judge's own previous marks, if any. */
  my_score: (Record<string, number> & { safety_concern: boolean; notes: string | null }) | null;
  my_vivas: { participant_id: number; score: number; notes: string | null }[];
  final_summary: string | null;
  bom_cost_ngn: number | null;
  budget_cap_ngn: number | null;
  local_content_percent: number | null;
  demo_video_url: string | null;
  repository_url: string | null;
  members: { id: number; full_name: string; cadre: string; institution_name: string }[];
};

export type StandingRow = {
  rank: number | null;
  team_id: number;
  name: string;
  judge_count: number;
  criteria: Record<string, number>;
  judges_collaboration: number;
  balance_index: number;
  total: number;
  eligible: boolean;
  pending: boolean;
  reasons: Blocker[];
  working_demo: boolean | null;
  members: { participant_id: number; full_name: string; cadre: string; verified_contributions: number; verified_hours: number; viva_average: number | null; meets_individual_bar: boolean }[];
};

export type JudgeSummary = {
  id: number;
  name: string;
  email: string;
  affiliation: string | null;
  expertise: string | null;
  teams_scored: number;
  vivas_recorded: number;
  competing_teams: number;
};

export type MatchingReport = {
  dry_run: boolean;
  teams_formed: number;
  hubs: {
    hub: string;
    pool_size: number;
    teams: { name?: string; members: { id: number; full_name: string; cadre: string; institution_name: string }[] }[];
    unmatched_by_cadre: Record<string, number>;
    stopped_because: string;
  }[];
};

export type Paginated<T> = { data: T[]; current_page: number; last_page: number; total: number };

export type Stats = {
  status: string;
  registrations_by_cadre: Record<string, { pending: number; verified: number; rejected: number }>;
  registrations_by_institution_type: Record<string, number>;
  teams_by_status: Record<string, number>;
  teams_by_origin: Record<string, number>;
  matching_pool_by_hub: Record<string, Record<string, number>>;
  verified_on_confirmed_team_rate: number | null;
  average_institutions_per_confirmed_team: number | null;
  contributions: { logged: number; verified: number; verified_hours: number };
};

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

export const getCurrentEdition = () => call<Edition>("GET", "/editions/current");
export const getEdition = (slug: string) => call<Edition>("GET", `/editions/${q(slug)}`);
export const getResults = (slug: string) => call<Results>("GET", `/editions/${q(slug)}/results`);
export const getCertificate = (code: string) => call<Certificate>("GET", `/certificates/${q(code.trim())}`);
export const register = (slug: string, body: Record<string, unknown>) =>
  call<{ participant: Participant; access_token: string; message: string }>("POST", `/editions/${q(slug)}/register`, { body });

// ---------------------------------------------------------------------------
// Students
// ---------------------------------------------------------------------------

export const student = (token: string) => ({
  me: () => call<Me>("GET", "/me", { token }),
  acceptCharter: () => call<{ charter_accepted_at: string }>("POST", "/me/charter", { token, body: { accept: true } }),
  setMatching: (optIn: boolean) => call<{ matching_opt_in: boolean }>("PUT", "/me/matching", { token, body: { opt_in: optIn } }),
  createTeam: (name: string, challengeId: number | null) =>
    call<Team>("POST", "/teams", { token, body: { name, challenge_id: challengeId } }),
  joinTeam: (inviteCode: string) => call<Team>("POST", "/teams/join", { token, body: { invite_code: inviteCode } }),
  leaveTeam: () => call<{ left: boolean }>("POST", "/team/leave", { token }),
  team: () => call<Team>("GET", "/team", { token }),
  renameTeam: (name: string) => call<Team>("PATCH", "/team", { token, body: { name } }),
  contributions: () => call<Contribution[]>("GET", "/team/contributions", { token }),
  logContribution: (body: Record<string, unknown>) => call<Contribution>("POST", "/team/contributions", { token, body }),
  verifyContribution: (id: number) => call<Contribution>("POST", `/team/contributions/${id}/verify`, { token }),
  submitMilestone: (key: string, body: { evidence_url: string; notes?: string | undefined }) =>
    call<MilestoneSubmission>("PUT", `/team/milestones/${q(key)}`, { token, body }),
  finalSubmission: (body: Record<string, unknown>) => call<Team>("PUT", "/team/final", { token, body }),
});

// ---------------------------------------------------------------------------
// Judges
// ---------------------------------------------------------------------------

export const judge = (token: string) => ({
  teams: () => call<JudgeTeam[]>("GET", "/judge/teams", { token }),
  score: (teamId: number, body: Record<string, unknown>) => call<Record<string, unknown>>("PUT", `/judge/teams/${teamId}/score`, { token, body }),
  vivas: (teamId: number, vivas: { participant_id: number; score: number; notes?: string | undefined }[]) =>
    call<{ recorded: number }>("PUT", `/judge/teams/${teamId}/vivas`, { token, body: { vivas } }),
});

// ---------------------------------------------------------------------------
// Organisers
// ---------------------------------------------------------------------------

export const organiser = (token: string) => ({
  editions: () => call<{ id: number; slug: string; name: string; status: string }[]>("GET", "/admin/editions", { token }),
  createEdition: (body: Record<string, unknown>) => call<Edition>("POST", "/admin/editions", { token, body }),
  edition: (slug: string) => call<Edition>("GET", `/admin/editions/${q(slug)}`, { token }),
  updateEdition: (slug: string, body: Record<string, unknown>) => call<Edition>("PATCH", `/admin/editions/${q(slug)}`, { token, body }),
  setStatus: (slug: string, status: string) =>
    call<{ status: string; teams_marked_incomplete?: number }>("POST", `/admin/editions/${q(slug)}/status`, { token, body: { status } }),
  addChallenge: (slug: string, body: Record<string, unknown>) => call<Challenge>("POST", `/admin/editions/${q(slug)}/challenges`, { token, body }),
  updateChallenge: (slug: string, id: number, body: Record<string, unknown>) =>
    call<Challenge>("PATCH", `/admin/editions/${q(slug)}/challenges/${id}`, { token, body }),
  addHub: (slug: string, body: Record<string, unknown>) => call<Hub>("POST", `/admin/editions/${q(slug)}/hubs`, { token, body }),
  updateHub: (slug: string, id: number, body: Record<string, unknown>) => call<Hub>("PATCH", `/admin/editions/${q(slug)}/hubs/${id}`, { token, body }),
  participants: (slug: string, filters: Record<string, string>) =>
    call<Paginated<Participant>>("GET", `/admin/editions/${q(slug)}/participants?${new URLSearchParams(filters).toString()}`, { token }),
  teams: (slug: string) => call<Team[]>("GET", `/admin/editions/${q(slug)}/teams`, { token }),
  matching: (slug: string, dryRun: boolean) => call<MatchingReport>("POST", `/admin/editions/${q(slug)}/matching`, { token, body: { dry_run: dryRun } }),
  judges: (slug: string) => call<JudgeSummary[]>("GET", `/admin/editions/${q(slug)}/judges`, { token }),
  addJudge: (slug: string, body: Record<string, unknown>) =>
    call<{ judge: JudgeSummary; access_token: string }>("POST", `/admin/editions/${q(slug)}/judges`, { token, body }),
  standings: (slug: string) => call<{ standings: StandingRow[] }>("GET", `/admin/editions/${q(slug)}/standings`, { token }),
  publish: (slug: string) => call<{ awards: number; certificates: number }>("POST", `/admin/editions/${q(slug)}/publish`, { token }),
  stats: (slug: string) => call<Stats>("GET", `/admin/editions/${q(slug)}/stats`, { token }),
  verifyParticipant: (id: number, status: string, note: string | null) =>
    call<Participant>("PATCH", `/admin/participants/${id}/verification`, { token, body: { verification_status: status, note } }),
  reissueParticipantToken: (id: number) => call<{ access_token: string }>("POST", `/admin/participants/${id}/token`, { token }),
  reissueJudgeToken: (id: number) => call<{ access_token: string }>("POST", `/admin/judges/${id}/token`, { token }),
  team: (id: number) => call<Team>("GET", `/admin/teams/${id}`, { token }),
  replaceMember: (id: number, outgoing: number, replacement: number | null) =>
    call<{ team: Team }>("POST", `/admin/teams/${id}/replace-member`, {
      token,
      body: { outgoing_participant_id: outgoing, replacement_participant_id: replacement },
    }),
  reviewMilestone: (id: number, key: string, status: string, note: string | null) =>
    call<MilestoneSubmission>("PUT", `/admin/teams/${id}/milestones/${q(key)}/review`, { token, body: { review_status: status, note } }),
  demo: (id: number, working: boolean, notes: string | null) =>
    call<{ working_demo: boolean }>("PUT", `/admin/teams/${id}/demo`, { token, body: { working_demo: working, notes } }),
  safety: (id: number, cleared: boolean) => call<{ safety_cleared: boolean }>("PUT", `/admin/teams/${id}/safety`, { token, body: { safety_cleared: cleared } }),
  teamStatus: (id: number, status: string, reason: string) => call<Team>("PUT", `/admin/teams/${id}/status`, { token, body: { status, reason } }),
  incubation: (id: number, selected: boolean) =>
    call<{ incubation_selected: boolean }>("PUT", `/admin/teams/${id}/incubation`, { token, body: { selected } }),
  deleteContribution: (id: number) => call<{ deleted: boolean }>("DELETE", `/admin/contributions/${id}`, { token }),
});

// ---------------------------------------------------------------------------
// Tokens on this device
// ---------------------------------------------------------------------------

export const TOKEN_KEYS = {
  student: "efc.student-token",
  judge: "efc.judge-token",
  organiser: "efc.organiser-token",
} as const;

export type TokenRole = keyof typeof TOKEN_KEYS;

/**
 * Students and judges stay signed in on their own device (localStorage).
 * The organiser token opens every record, so it lives only for the browser
 * tab (sessionStorage).
 */
function store(role: TokenRole): Storage | null {
  if (typeof window === "undefined") return null;
  return role === "organiser" ? window.sessionStorage : window.localStorage;
}

export function readToken(role: TokenRole): string | null {
  try {
    return store(role)?.getItem(TOKEN_KEYS[role]) ?? null;
  } catch {
    return null;
  }
}

export function saveToken(role: TokenRole, token: string): void {
  try {
    store(role)?.setItem(TOKEN_KEYS[role], token.trim());
  } catch {
    // Private mode or storage disabled: the session still works until reload.
  }
}

export function clearToken(role: TokenRole): void {
  try {
    store(role)?.removeItem(TOKEN_KEYS[role]);
  } catch {
    // ignore
  }
}
