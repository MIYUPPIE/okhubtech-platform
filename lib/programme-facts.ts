/**
 * The figures /bootcamp, /schools and /studio fill into their copy, each
 * read from a data file or the content the page was built with, never typed.
 *
 * The documents (lib/bootcamp-page.ts, lib/schools.ts, lib/studio.ts, or the
 * admin's copies) write {tokens}; the pages fill them from here. Pass the
 * content the page loaded (API or lib/) so every page agrees with /bootcamp,
 * /kits and /products. Same idea as lib/home-facts.ts for the home page.
 */

import type { BootcampProject } from "@/lib/bootcamp";
import { BOOTCAMP_TOKENS, naira, type BootcampContent } from "@/lib/bootcamp-page";
import { DISCOUNT_TIERS, type Kit } from "@/lib/kits";
import type { Product } from "@/lib/products";
import { BOOK, SCHOOLS_TOKENS, SESSIONS, THREE_DAY } from "@/lib/schools";
import type { PortfolioItem } from "@/lib/portfolio";
import { STUDIO_TOKENS, type StudioCount } from "@/lib/studio";
import { numberWord, numberWordTitle } from "@/lib/tokens";

export type BootcampFacts = Readonly<Record<keyof typeof BOOTCAMP_TOKENS, string>>;
export type SchoolsFacts = Readonly<Record<keyof typeof SCHOOLS_TOKENS, string>>;
export type StudioFacts = Readonly<Record<keyof typeof STUDIO_TOKENS, string>>;
export type StudioCounts = Readonly<Record<StudioCount, number>>;

const percent = (rate: number) => `${Math.round(rate * 100)}%`;

/** The "bootcamp" document's cohort: the programme's name, the enrolling cohort and its numbers. */
export type BootcampCohort = BootcampContent["cohort"];

export function bootcampFacts(input: { cohort: BootcampCohort; projects: readonly BootcampProject[] }): BootcampFacts {
  const n = input.projects.length;
  const c = input.cohort;
  return {
    cohortName: c.name,
    intake: c.intake,
    buildCount: numberWord(n),
    BuildCount: numberWordTitle(n),
    ageRange: `${c.ageMin} to ${c.ageMax}`,
    months: String(c.months),
    weeks: String(c.weeks),
    tuition: naira(c.tuitionNaira),
    practical: `${c.practicalPercent}%`,
    theory: `${c.theoryPercent}%`,
  };
}

/** "5% off at 5 or more kits, 10% off at 10 or more": the tiers smallest first, as /schools has always said it. */
export function packDiscounts(tiers: readonly { minQty: number; rate: number }[] = DISCOUNT_TIERS): string {
  return [...tiers]
    .sort((a, b) => a.minQty - b.minQty)
    .map((t, i) => `${percent(t.rate)} off at ${t.minQty} or more${i === 0 ? " kits" : ""}`)
    .join(", ");
}

export function schoolsFacts(input: { cohort: BootcampCohort; projects: readonly BootcampProject[]; kits: readonly Kit[] }): SchoolsFacts {
  return {
    ...bootcampFacts(input),
    kitCount: numberWord(input.kits.length),
    KitCount: numberWordTitle(input.kits.length),
    bookChapters: String(BOOK.chapters),
    bookProjects: String(BOOK.projects),
    sessionCount: numberWord(SESSIONS.length),
    SessionCount: numberWordTitle(SESSIONS.length),
    intensiveDays: String(THREE_DAY.length),
    packDiscounts: packDiscounts(),
  };
}

export function studioFacts(input: {
  cohort: BootcampCohort;
  projects: readonly BootcampProject[];
  kits: readonly Kit[];
  products: readonly Product[];
  /** The published portfolio, so projects added in the admin are counted. */
  portfolio: readonly PortfolioItem[];
}): { facts: StudioFacts; counts: StudioCounts } {
  return {
    facts: bootcampFacts(input),
    counts: {
      products: input.products.length,
      portfolio: input.portfolio.length,
      kits: input.kits.length,
      bootcamp: input.projects.length,
    },
  };
}
