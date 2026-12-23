#!/usr/bin/env node
/**
 * Gate: the editable page documents for /nfc, /bootcamp, /schools and
 * /studio say nothing the site cannot back, and the NFC price table can
 * price an order.
 *
 * Each page's copy is a content document (lib/nfc.ts NFC, lib/bootcamp-page.ts
 * BOOTCAMP_PAGE, lib/schools.ts SCHOOLS, lib/studio.ts STUDIO) that the admin
 * can edit. This gate runs on the seeds here, on whatever the PHP API sends
 * before a build (scripts/content/sync-content.mjs gateProblems), and the
 * FORBIDDEN lists below are copied into the content contract so every admin
 * save runs them too. Five failures it exists to prevent:
 *
 *  1. UNSOURCED FIGURES. "500+ trained", "5,200 jobs enabled", "15 awards":
 *     /studio shipped all of these with nothing on file behind them. No "N+"
 *     figure, award or impact claim on any of the four pages.
 *  2. TYPED PRICES AND COUNTS. A price belongs in the NFC price table or the
 *     kit catalogue, never in copy. A count is a {token} the page fills from
 *     data ("{BuildCount} builds"); an unknown token is refused.
 *  3. BROKEN LINKS. Every internal href opens a page the site has; every
 *     /schools anchor names a section the page renders.
 *  4. A PRICE TABLE THAT CANNOT PRICE. Every form, chip and extra priced in
 *     whole naira, breaks start at 1 unit and never rise, and the cost per
 *     card never rises with the quantity (the order PDF is built from this).
 *  5. LOST STRUCTURE. Each NFC form, chip and extra once; both /schools
 *     training options once; each /studio footage level once; pathway kits
 *     that exist in the catalogue. Plus the catalogue's own banned claims
 *     (guarantees, "best-selling", a named school) on /schools.
 *  6. A COHORT PLAN THAT DOES NOT ADD UP. /bootcamp's weeks run 1 to N over
 *     the months, practical + theory = 100, marks = 100, timetables run
 *     forwards and keep theory near the promised share, the laptop is
 *     required and not included in tuition, store prices run low to high.
 *     No "academy", "kids" or internal planning figures.
 *
 * Deterministic and offline. Needs Node 22.6+ (type stripping).
 *   node scripts/verify-programmes.mjs
 */

import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { UNSOURCED_TEXT } from "./verify-home.mjs";
import { BANNED } from "./verify-kits.mjs";
import { knownRoutes } from "./verify-lab.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

const typedPrice = (why) => ({ re: /(?:₦|\bN)\s?\d[\d,]*/, why });

/** Rules for each document's copy. The content contract copies these to the PHP API. */
export const NFC_FORBIDDEN = [...UNSOURCED_TEXT, typedPrice("a typed naira price (prices live in the price table)")];
/** The programme is the "4IR Bootcamp" and a group of students is a "cohort"; the brief's planning numbers are not for parents. */
export const BOOTCAMP_FORBIDDEN = [
  ...UNSOURCED_TEXT,
  typedPrice("a typed naira price (tuition and store prices are numbers; write {tuition})"),
  { re: /\bacadem(?:y|ies)\b/i, why: 'say "4IR Bootcamp" or "cohort", not academy' },
  { re: /\bkids\b/i, why: 'say "students" or "ages {ageRange}", not kids' },
  { re: /\bsurplus\b|operating cost|\brevenue\b|\bprofit\b|\bbudget\b|\bcontingency\b|cost of goods/i, why: "an internal planning figure, not for the public page" },
];
export const SCHOOLS_FORBIDDEN = [
  ...UNSOURCED_TEXT,
  typedPrice("a typed naira price (kit prices come from the catalogue; training is quoted per school)"),
  ...BANNED,
];
export const STUDIO_FORBIDDEN = [...UNSOURCED_TEXT, typedPrice("a typed naira price")];

/** Every string in a value, with its path, e.g. ["hero.intro", "..."]. */
export function strings(value, path = "") {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  }
  return [];
}

const pathOf = (href) => href.split("#")[0].replace(/(.)\/$/, "$1");

/**
 * Rules every document shares: forbidden claims, known tokens, internal links
 * that resolve. Anchors (#...) are left to the document's own check.
 * @returns {string[]}
 */
export function checkCopy(doc, { forbidden, tokens, routes }) {
  const problems = [];
  const known = new Set(tokens);
  for (const [path, value] of strings(doc)) {
    for (const { re, why } of forbidden) {
      const m = value.match(re);
      if (m) problems.push(`${path}: ${why} ("${m[0]}")`);
    }
    for (const [, name] of value.matchAll(/\{([^{}]*)\}/g)) {
      if (!known.has(name)) {
        problems.push(
          `${path}: {${name}} is not a known value${known.size ? `; use one of ${[...known].map((t) => `{${t}}`).join(", ")}` : "; this page takes none"}`,
        );
      }
    }
    if (/(^|\.)href$/.test(path) && value.startsWith("/") && !routes.has(pathOf(value))) {
      problems.push(`${path}: ${value} is not a page on the site`);
    }
  }
  return problems;
}

/** Each value in `want` exactly once in `got`. */
function exactlyOnce(label, got, want) {
  const problems = [];
  for (const id of want) {
    const n = got.filter((x) => x === id).length;
    if (n !== 1) problems.push(`${label}: "${id}" appears ${n} times; it must appear once`);
  }
  for (const id of got) if (!want.includes(id)) problems.push(`${label}: "${id}" is not one the site knows`);
  return problems;
}

function dupes(label, values) {
  const seen = new Set();
  const problems = [];
  for (const v of values) {
    if (seen.has(v)) problems.push(`${label}: "${v}" appears twice`);
    seen.add(v);
  }
  return problems;
}

const BASE = { form: "pvc-card", chip: "ntag213", sides: "single", qty: 50, extras: [], stripeData: "", designBy: "self", delivery: "pickup" };

/**
 * The "nfc" document. `nfc` is lib/nfc.ts, loaded; its pricingProblems() is
 * the same check the page runs on what the API sends.
 * @returns {string[]}
 */
export function checkNfcDocument(doc, nfc, routes) {
  const problems = [...checkCopy(doc, { forbidden: NFC_FORBIDDEN, tokens: [], routes }), ...nfc.pricingProblems(doc)];
  if (problems.length) return problems;

  // Behaviour, with this table: the cost per card never rises with quantity,
  // and the quote's lines always add up to its total.
  const cat = nfc.catalogueOf(doc);
  for (const f of cat.forms) {
    let last = Infinity;
    for (const qty of [f.minQty, 10, 24, 25, 49, 50, 99, 100, 249, 250, 499, 500, 1000, nfc.MAX_QTY]) {
      if (qty < f.minQty) continue;
      const q = nfc.quote({ ...BASE, form: f.id, qty }, cat);
      const each = q.total / q.qty;
      if (each > last + 1e-9) problems.push(`pricing: ${f.id} costs more per card at ${qty} units (${each}) than at a smaller order (${last})`);
      last = each;
    }
  }
  const q = nfc.quote({ ...BASE, qty: 120, sides: "double", extras: ["serial", "hole", "magstripe"], designBy: "okhub", delivery: "outside" }, cat);
  if (q.lines.reduce((s, l) => s + l.amount, 0) !== q.total || !Number.isFinite(q.total)) problems.push("pricing: a quote's lines do not add up to its total");
  return problems;
}

/**
 * The "bootcamp" document. `bootcamp` is lib/bootcamp-page.ts, loaded; its
 * cohortProblems() checks the plan adds up (weeks, 90/10, marks, timetables,
 * fees, store prices, section anchors), the same check the API runs on save.
 * @returns {string[]}
 */
export function checkBootcampDocument(doc, routes, tokens, bootcamp) {
  return [
    ...checkCopy(doc, { forbidden: BOOTCAMP_FORBIDDEN, tokens, routes }),
    ...dupes("builds.loop", (doc.builds?.loop ?? []).map((s) => s.label)),
    ...bootcamp.cohortProblems(doc),
  ];
}

/**
 * The "schools" document.
 * @param {Set<string>} kitSlugs the catalogue's kits
 * @param {readonly string[]} sections the ids of the page's sections (SCHOOLS_SECTIONS)
 * @returns {string[]}
 */
export function checkSchoolsDocument(doc, routes, tokens, kitSlugs, sections) {
  const problems = checkCopy(doc, { forbidden: SCHOOLS_FORBIDDEN, tokens, routes });
  const anchors = new Set(sections.map((s) => `#${s}`));
  const anchor = (path, href) => {
    if (href !== undefined && !anchors.has(href)) problems.push(`${path}: ${href} is not a section of /schools; use one of ${[...anchors].join(", ")}`);
  };
  (doc.hero?.onThisPage ?? []).forEach((l, i) => anchor(`hero.onThisPage[${i}].href`, l.href));
  (doc.parts?.items ?? []).forEach((p, i) => anchor(`parts.items[${i}].href`, p.href));
  problems.push(...dupes("hero.onThisPage", (doc.hero?.onThisPage ?? []).map((l) => l.href)));
  (doc.studentLab?.pathway ?? []).forEach((s, i) => {
    for (const slug of s.kits ?? []) if (!kitSlugs.has(slug)) problems.push(`studentLab.pathway[${i}]: kit "${slug}" is not in the catalogue`);
  });
  problems.push(...exactlyOnce("staff.options", (doc.staff?.options ?? []).map((o) => o.key), ["intensive", "academy"]));
  problems.push(...dupes("staff.tracks", (doc.staff?.tracks ?? []).map((t) => t.track)));
  return problems;
}

/**
 * The "studio" document. Its services list keeps CCTV and access control,
 * linked to its page (scripts/verify-security.mjs checks the seed for the same).
 * @returns {string[]}
 */
export function checkStudioDocument(doc, routes, tokens) {
  const cctv = (doc.services?.catalogue ?? []).some((s) => pathOf(s.href ?? "") === "/services/cctv-surveillance" && /access control/i.test(s.title ?? ""));
  return [
    ...(cctv ? [] : ['services.catalogue: keep "CCTV & Access Control" linking to /services/cctv-surveillance']),
    ...checkCopy(doc, { forbidden: STUDIO_FORBIDDEN, tokens, routes }),
    ...exactlyOnce("levels.items", (doc.levels?.items ?? []).map((l) => l.id), ["primary", "secondary", "bootcamp", "training"]),
    ...dupes("hero.stats", (doc.hero?.stats ?? []).map((s) => s.count)),
    ...dupes("numbers.items", (doc.numbers?.items ?? []).map((s) => s.count)),
    ...dupes("services.catalogue", (doc.services?.catalogue ?? []).map((s) => s.href)),
  ];
}

/** Everything the checks need from lib/, loaded under Node's type stripping. */
export async function loadSources(root) {
  const load = (p) => import(pathToFileURL(join(root, p)).href);
  const [nfc, bootcamp, schools, studio, kits] = await Promise.all([
    load("lib/nfc.ts"),
    load("lib/bootcamp-page.ts"),
    load("lib/schools.ts"),
    load("lib/studio.ts"),
    load("lib/kits.ts"),
  ]);
  return { nfc, bootcamp, schools, studio, kits };
}

/** The four seeds, as the build would see them. @returns {Promise<string[]>} */
export async function findProblems(root = ROOT) {
  const { nfc, bootcamp, schools, studio, kits } = await loadSources(root);
  const routes = knownRoutes(root);
  const tag = (name, list) => list.map((p) => `${name}: ${p}`);
  return [
    ...tag("nfc", checkNfcDocument(nfc.NFC, nfc, routes)),
    ...tag("bootcamp", checkBootcampDocument(bootcamp.BOOTCAMP_PAGE, routes, Object.keys(bootcamp.BOOTCAMP_TOKENS), bootcamp)),
    ...tag(
      "schools",
      checkSchoolsDocument(schools.SCHOOLS, routes, Object.keys(schools.SCHOOLS_TOKENS), new Set(kits.KITS.map((k) => k.slug)), schools.SCHOOLS_SECTIONS),
    ),
    ...tag("studio", checkStudioDocument(studio.STUDIO, routes, Object.keys(studio.STUDIO_TOKENS))),
  ];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const problems = await findProblems();
  if (problems.length) {
    console.error(`verify-programmes: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log("PASS  /nfc, /bootcamp, /schools and /studio copy: no unsourced figures, known tokens, links resolve, NFC prices can price an order");
}
