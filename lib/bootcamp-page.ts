/**
 * What /bootcamp says around the build list: the cohort's name and status,
 * the hero line, the section headings and the closing panel.
 *
 * One content document, "bootcamp": the PHP API stores it and the admin
 * edits it under Site content > Bootcamp page. BOOTCAMP_PAGE below is the
 * seed the API imports and the copy the build falls back to. The builds
 * themselves are the "bootcamp-projects" collection (lib/bootcamp.ts); the
 * YouTube channel stays in lib/bootcamp.ts, where scripts/verify-bootcamp.mjs
 * checks it is a real profile and not a placeholder.
 *
 * Rules, enforced by scripts/verify-programmes.mjs on this file, on what the API
 * sends at build time, and (copied into the contract) on every admin save:
 *
 *  - No typed counts. "Six builds" is "{BuildCount} builds": the page counts
 *    the published projects, so adding one changes the sentence too.
 *  - No "500+ trained", no awards or impact claims: nothing on file backs them.
 *  - No typed price.
 *
 * The apply buttons ("Join the next cohort") are not here: they belong to
 * the enquiry flow, not to the copy.
 *
 * Import-free so Node can load it directly in the gates.
 */

export type BootcampLoopStep = {
  /** Picks the icon. */
  readonly icon: "radar" | "cpu" | "zap";
  /** @minLength 2 */
  readonly label: string;
};

export type BootcampContent = {
  readonly seo: {
    /** Search result snippet. Tokens are filled before it is sent. @minLength 70 @maxLength 160 */
    readonly description: string;
  };
  readonly cohort: {
    /** The programme's name: the page title and every mention on the site. @minLength 3 @maxLength 60 */
    readonly name: string;
    /** Small uppercase line above the name, e.g. "Running now". @minLength 2 */
    readonly status: string;
  };
  readonly hero: {
    /** @minLength 10 */
    readonly intro: string;
  };
  readonly builds: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 10 */
    readonly intro: string;
    /** The loop every build runs, shown as chips with arrows. @minItems 1 @maxItems 5 */
    readonly loop: readonly BootcampLoopStep[];
  };
  readonly follow: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 2 */
    readonly linkLabel: string;
  };
  readonly cta: {
    /** @minLength 3 */
    readonly title: string;
  };
};

/** The {tokens} /bootcamp copy may use. lib/programme-facts.ts fills each from the data. */
export const BOOTCAMP_TOKENS = {
  cohortName: "the cohort's name, e.g. 4IR Bootcamp",
  buildCount: 'number of published builds as a word, e.g. "six"',
  BuildCount: 'the same, capitalised for the start of a sentence, e.g. "Six"',
} as const;

export const BOOTCAMP_PAGE: BootcampContent = {
  seo: {
    description:
      "Robotics and AI training in Ibadan. The OKHub {cohortName} cohort builds {buildCount} working systems, from a self-driving robot car to a smart water pump.",
  },
  cohort: {
    name: "4IR Bootcamp",
    status: "Running now",
  },
  hero: {
    intro: "{BuildCount} builds. Every one of them a working system by the end, not a slide about one.",
  },
  builds: {
    eyebrow: "What this cohort builds",
    title: "{BuildCount} systems, start to finish.",
    intro: "Sensing, decisions and actuation: the same loop, {buildCount} different problems.",
    loop: [
      { icon: "radar", label: "Sensing" },
      { icon: "cpu", label: "Decisions" },
      { icon: "zap", label: "Actuation" },
    ],
  },
  follow: {
    eyebrow: "Follow the builds",
    title: "Cohort work goes up on YouTube.",
    linkLabel: "Open the channel",
  },
  cta: {
    title: "Join the next cohort.",
  },
};
