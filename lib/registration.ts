/**
 * What is open for registration, for the home page band, the header bar and
 * the cross-links on /bootcamp, /schools and /efc.
 *
 * Two programmes:
 *  - the 4IR Bootcamp's enrolling cohort: everything (name, intake, ages,
 *    hours, tuition) is read from the "bootcamp" document the page was
 *    built with, so the band can never disagree with /bootcamp;
 *  - the Engineering Family Challenge: the rules are lib/efc.ts, and whether
 *    registration is open right now is asked of the API in the browser
 *    (lib/efc-status.ts), because an organiser opens and closes it.
 */

import { naira, type BootcampContent } from "./bootcamp-page.ts";
import { cohortDays, cohortSchedule, sessionHours } from "./cohort-schedule.ts";
import { DEFAULT_RULES, EFC_NAME, EFC_TAGLINE } from "./efc.ts";

export type BootcampRegistration = {
  /** "4IR Bootcamp" */
  readonly name: string;
  /** "2027 cohort": the apply form records it. */
  readonly intake: string;
  /** "10 to 16" */
  readonly ageRange: string;
  /** "12pm to 3pm", or "" when the tables disagree. */
  readonly hours: string;
  /** "Saturdays in term and Monday to Friday in the holidays" */
  readonly days: string;
  /** "Saturdays in term and Monday to Friday in the holidays, 12pm to 3pm" */
  readonly schedule: string;
  /** "₦150,000" */
  readonly tuition: string;
  readonly months: number;
  /** Curriculum month titles, for the one-line "what they build". */
  readonly tracks: readonly string[];
  /** The first curriculum week that flies drones, or null when the plan has none. */
  readonly droneWeek: number | null;
  readonly href: "/bootcamp";
};

export function bootcampRegistration(doc: Pick<BootcampContent, "cohort" | "timetable" | "curriculum">): BootcampRegistration {
  const c = doc.cohort;
  const hours = [...new Set(doc.timetable.tables.map(sessionHours))];
  return {
    name: c.name,
    intake: c.intake,
    ageRange: `${c.ageMin} to ${c.ageMax}`,
    hours: hours.length === 1 ? (hours[0] ?? "") : "",
    days: cohortDays(doc.timetable.tables),
    schedule: cohortSchedule(doc.timetable.tables),
    tuition: naira(c.tuitionNaira),
    months: c.months,
    tracks: doc.curriculum.months.map((m) => m.title),
    droneWeek: droneWeek(doc),
    href: "/bootcamp",
  };
}

/** The first week whose activity or output mentions drones: the site only talks about drones while the plan teaches them. */
export function droneWeek(doc: Pick<BootcampContent, "curriculum">): number | null {
  for (const m of doc.curriculum.months) {
    for (const w of m.weeks) if (/\bdrones?\b/i.test(`${w.activity} ${w.output}`)) return w.week;
  }
  return null;
}

export const EFC_REGISTRATION = {
  name: EFC_NAME,
  tagline: EFC_TAGLINE,
  ageRange: `${DEFAULT_RULES.min_age} to ${DEFAULT_RULES.max_age}`,
  href: "/efc/",
  registerHref: "/efc/register/",
} as const;

export type EfcRegistrationState =
  | { readonly kind: "checking" }
  | { readonly kind: "open"; readonly edition: string; readonly closes: string | null }
  | { readonly kind: "soon" };

/**
 * An edition payload from GET /efc/editions/current (or null when there is
 * none, or the API could not be reached) to what the site says. Anything but
 * a clear registration_open: true reads as "soon", so the site never sends a
 * student to a form that will refuse them.
 */
export function registrationState(
  edition: { name?: unknown; registration_open?: unknown; schedule?: { registration_closes_at?: unknown } | null } | null,
): EfcRegistrationState {
  if (edition === null || edition.registration_open !== true) return { kind: "soon" };
  const closes = edition.schedule?.registration_closes_at;
  return {
    kind: "open",
    edition: typeof edition.name === "string" ? edition.name : "",
    closes: typeof closes === "string" ? closes : null,
  };
}

/** Which halves of the header's registration bar a path shows: a programme's own pages drop their own. */
export function announcementKeys(pathname: string): ("bootcamp" | "efc")[] {
  const path = pathname.replace(/\/$/, "") || "/";
  const keys: ("bootcamp" | "efc")[] = [];
  if (!(path === "/bootcamp" || path.startsWith("/bootcamp/"))) keys.push("bootcamp");
  if (!(path === "/efc" || path.startsWith("/efc/"))) keys.push("efc");
  return keys;
}
