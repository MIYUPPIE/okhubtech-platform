/**
 * Engineering Family Challenge: page copy and pure helpers.
 *
 * The rules themselves live in the PHP API (services/api/config/efc.php),
 * which enforces them. This file mirrors the facts the public page states
 * (cadres, programmes, rubric weights, milestones, awards, thresholds) so the
 * page renders as static HTML for search engines. scripts/verify-efc.mjs
 * fails the build if any of these drift from the PHP config.
 *
 * Import-free so the gate tests can load it with plain Node.
 */

export const EFC_NAME = "Engineering Family Challenge";
export const EFC_TAGLINE = "One Problem. Different Skills. One Solution.";

export type CadreKey = "engineer" | "technologist" | "technician" | "craftsman";

export const CADRE_KEYS: readonly CadreKey[] = ["engineer", "technologist", "technician", "craftsman"];

export type Cadre = {
  key: CadreKey;
  label: string;
  responsibility: string;
  owns: string;
  /** Who this cadre is, in a student's words. */
  learning: string;
};

export const CADRES: readonly Cadre[] = [
  {
    key: "engineer",
    label: "Engineer",
    responsibility: "Design and analysis",
    owns: "Engineering calculations, system design, drawings, load and safety analysis.",
    learning: "University students on a B.Eng or B.Sc Engineering programme.",
  },
  {
    key: "technologist",
    label: "Technologist",
    responsibility: "Technology integration",
    owns: "Sensors, controllers, software, connectivity and system integration.",
    learning: "HND students at a polytechnic, or B.Tech students.",
  },
  {
    key: "technician",
    label: "Technician",
    responsibility: "Installation and testing",
    owns: "Wiring, installation, calibration, test procedures and fault finding.",
    learning: "ND students at a polytechnic or monotechnic.",
  },
  {
    key: "craftsman",
    label: "Craftsman",
    responsibility: "Fabrication and assembly",
    owns: "Fabrication, machining, welding, carpentry, finishing and assembly.",
    learning: "Technical college (NTC, ANTC), VEI and skills-centre students, trade-test candidates and registered apprentices.",
  },
];

export type Programme = {
  key: string;
  label: string;
  cadre: CadreKey;
  institutionTypes: readonly string[];
};

/** Mirrors 'programmes' in config/efc.php. The programme decides the cadre. */
export const PROGRAMMES: readonly Programme[] = [
  { key: "beng", label: "B.Eng / B.Sc Engineering", cadre: "engineer", institutionTypes: ["university"] },
  { key: "btech", label: "B.Tech (Engineering Technology)", cadre: "technologist", institutionTypes: ["university", "polytechnic"] },
  { key: "hnd", label: "Higher National Diploma (HND)", cadre: "technologist", institutionTypes: ["polytechnic", "monotechnic"] },
  { key: "nd", label: "National Diploma (ND)", cadre: "technician", institutionTypes: ["polytechnic", "monotechnic"] },
  { key: "ntc", label: "National Technical Certificate (NTC)", cadre: "craftsman", institutionTypes: ["technical_college"] },
  { key: "antc", label: "Advanced National Technical Certificate (ANTC)", cadre: "craftsman", institutionTypes: ["technical_college"] },
  { key: "nsq", label: "National Skills Qualification (NSQ)", cadre: "craftsman", institutionTypes: ["vocational_enterprise_institution", "skills_centre", "technical_college"] },
  { key: "trade_test", label: "Trade Test (Grade I-III)", cadre: "craftsman", institutionTypes: ["skills_centre", "workshop"] },
  { key: "apprenticeship", label: "Registered apprenticeship", cadre: "craftsman", institutionTypes: ["workshop", "skills_centre"] },
];

export const INSTITUTION_TYPES: Readonly<Record<string, string>> = {
  university: "University",
  polytechnic: "Polytechnic",
  monotechnic: "Monotechnic",
  technical_college: "Technical college",
  vocational_enterprise_institution: "Vocational enterprise institution (VEI)",
  skills_centre: "Skills acquisition centre",
  workshop: "Workshop (apprenticeship)",
};

export const STUDY_STATUSES: Readonly<Record<string, string>> = {
  current_student: "Currently enrolled",
  recent_graduate: "Completed within the last 12 months",
  apprentice: "Registered apprentice (craftsman only)",
};

export const CONTRIBUTION_CATEGORIES: Readonly<Record<string, string>> = {
  design: "Design and drawings",
  analysis: "Calculations and analysis",
  integration: "Electronics and integration",
  software: "Software and firmware",
  wiring: "Wiring and installation",
  testing: "Testing and calibration",
  fabrication: "Fabrication and machining",
  assembly: "Assembly and finishing",
  procurement: "Sourcing and costing",
  documentation: "Documentation and reporting",
};

export type Criterion = { key: string; label: string; weight: number; guide: string };

/** Mirrors 'rubric' in config/efc.php. Weights add up to 100. */
export const RUBRIC: readonly Criterion[] = [
  { key: "functionality", label: "Practical functionality", weight: 25, guide: "Does it work, live, on the stated problem? A simple machine that works beats a beautiful one that does not." },
  { key: "innovation", label: "Problem-solving and innovation", weight: 20, guide: "How well the solution fits the real problem and the users who have it." },
  { key: "technical_quality", label: "Technical quality and safety", weight: 15, guide: "Build quality, wiring standard, guarding, electrical and mechanical safety." },
  { key: "collaboration", label: "Collaboration across the four cadres", weight: 20, guide: "Did every cadre shape the result? Judge from the individual vivas and the team demo." },
  { key: "affordability", label: "Affordability and local content", weight: 10, guide: "Cost against budget, locally fabricated and locally sourced parts." },
  { key: "scalability", label: "Scalability and commercial potential", weight: 10, guide: "Could a small Nigerian business build, sell, maintain and repair it?" },
];

export type Milestone = { key: string; title: string; week: number };

/** Mirrors 'milestones' in config/efc.php. */
export const MILESTONES: readonly Milestone[] = [
  { key: "design_review", title: "Concept and design review", week: 2 },
  { key: "build_plan", title: "Bill of materials and build plan", week: 3 },
  { key: "mid_build", title: "Mid-build demonstration", week: 5 },
  { key: "test_log", title: "Functional test log", week: 7 },
];

/** Mirrors 'defaults' in config/efc.php. */
export const DEFAULT_RULES = {
  min_age: 15,
  max_age: 35,
  guardian_consent_under: 18,
  min_distinct_institutions: 2,
  min_verified_contributions: 3,
  max_hours_per_contribution: 12,
  viva_pass_mark: 5,
  min_judges_per_team: 3,
} as const;

export type EfcRules = { [K in keyof typeof DEFAULT_RULES]: number };

/** Mirrors 'awards' in config/efc.php. */
export const AWARDS: Readonly<Record<string, string>> = {
  first_place: "First Place",
  second_place: "Second Place",
  third_place: "Third Place",
  engineering_family: "Engineering Family Award",
  best_local_content: "Best Affordability and Local Content",
  outstanding_engineer: "Outstanding Engineer",
  outstanding_technologist: "Outstanding Technologist",
  outstanding_technician: "Outstanding Technician",
  outstanding_craftsman: "Outstanding Craftsman",
};

export const AWARD_NOTES: Readonly<Record<string, string>> = {
  first_place: "Top three eligible teams by weighted score.",
  engineering_family: "The eligible team with the best collaboration score: the most even, best-explained work across all four cadres.",
  best_local_content: "The eligible team with the best affordability and local-content score.",
  outstanding_engineer: "The best individual viva in each cadre, among students who met the individual bar on a team whose prototype worked.",
};

export type Phase = { key: string; title: string; length: string; summary: string };

/** The edition lifecycle, in order. Keys match EditionStatus in the API. */
export const PHASES: readonly Phase[] = [
  { key: "registration", title: "Registration", length: "3 to 4 weeks", summary: "Register under your cadre, upload proof of study and sign the team charter. Form a team with an invite code or join the matching pool." },
  { key: "team_formation", title: "Team formation", length: "1 week", summary: "Registration closes. Organisers form balanced teams from the matching pool. Every team finishes signing." },
  { key: "building", title: "Building", length: "6 weeks", summary: "Rosters lock. Log your own work, verify your teammates', pass four milestones and make the final submission." },
  { key: "judging", title: "Demo day and finale", length: "1 to 2 days", summary: "A live working test, a panel of judges, and a short viva where every member explains their own part." },
  { key: "completed", title: "Results", length: "", summary: "Awards and a verifiable certificate for every member." },
];

export const STATUS_LABELS: Readonly<Record<string, string>> = {
  draft: "In preparation",
  registration: "Registration open",
  team_formation: "Team formation",
  building: "Build phase",
  judging: "Demo day and judging",
  completed: "Results published",
};

/** A team ranks for a prize only if every one of these holds. */
export const PRIZE_GATES: readonly string[] = [
  "The prototype passes the live working test on demo day.",
  "Every milestone is accepted by the organisers.",
  "The final submission is in, and the bill of materials is within the challenge budget.",
  "Every member has at least 3 contributions verified by a teammate.",
  "Every member passes their individual viva (5 out of 10 or better).",
  "No safety concern raised by a judge is left uncleared.",
];

export const CHARTER: readonly string[] = [
  "Every member is an equal partner. No cadre directs another.",
  "The team owns the innovation jointly, in equal shares, unless all four members later agree otherwise in writing.",
  "Every member logs their own work and verifies teammates' logs honestly.",
  "Every member explains and demonstrates their own contribution to the judges.",
  "Safety rules at the build hub are followed at all times.",
];

export type Faq = { q: string; a: string };

export const FAQS: readonly Faq[] = [
  { q: "Do I need a team before I register?", a: "No. Register on your own and join the matching pool. Organisers form balanced teams of four from different institutions, at the hub you choose." },
  { q: "I am at a technical college. Can I enter?", a: "Yes. Craftsmen are one of the four seats on every team, with the same standing, the same certificate and their own Outstanding Craftsman award." },
  { q: "I am under 18.", a: "You can enter from 15. A parent or guardian gives their name, phone number and consent when you register." },
  { q: "What does it cost?", a: "Nothing to enter. Teams build within a published materials budget, and partners supply tools and workspace at the build hub." },
  { q: "Who owns what we build?", a: "All four members, in equal shares. Everyone signs the team charter before the team can compete." },
  { q: "What if one person does all the work?", a: "Then the team cannot win. Each member logs their own work, a teammate verifies it, and every member explains their own part to the judges." },
];

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

export function cadreLabel(key: string): string {
  return CADRES.find((c) => c.key === key)?.label ?? key;
}

export function programmesFor(cadre: string): Programme[] {
  return PROGRAMMES.filter((p) => p.cadre === cadre);
}

export function institutionTypesFor(programmeKey: string): string[] {
  return [...(PROGRAMMES.find((p) => p.key === programmeKey)?.institutionTypes ?? [])];
}

/** Whole years between a YYYY-MM-DD birth date and a date. Null if malformed. */
export function ageOn(dob: string, asOf: Date): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  let age = asOf.getUTCFullYear() - y;
  const beforeBirthday = asOf.getUTCMonth() + 1 < mo || (asOf.getUTCMonth() + 1 === mo && asOf.getUTCDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

/** True when the student is under the guardian-consent age on that date. */
export function needsGuardian(dob: string, guardianUnder: number, asOf: Date): boolean {
  const age = ageOn(dob, asOf);
  return age !== null && age < guardianUnder;
}

/** Organiser buttons: the statuses an edition may move to next. Mirrors EditionStatus::canMoveTo. */
export function nextStatuses(status: string): string[] {
  switch (status) {
    case "draft":
      return ["registration"];
    case "registration":
      return ["draft", "team_formation"];
    case "team_formation":
      return ["registration", "building"];
    case "building":
      return ["judging"];
    default:
      return [];
  }
}

/** The index of the current phase in PHASES, or -1 before registration. */
export function phaseIndex(status: string): number {
  return PHASES.findIndex((p) => p.key === status);
}

export function naira(n: number | null | undefined): string {
  if (n === null || n === undefined) return "Not set";
  return `₦${Math.round(n).toLocaleString("en-NG")}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "To be announced";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "To be announced";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
}
