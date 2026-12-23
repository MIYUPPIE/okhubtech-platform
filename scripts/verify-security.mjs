#!/usr/bin/env node
/**
 * Gate: /services/cctv-surveillance sells CCTV and access control training,
 * purchase and installation, and promises nothing it cannot back up.
 *
 * lib/security.ts is a sales page in data form, which is where overclaiming
 * creeps in. This gate stops the specific ways it could:
 *
 *  1. PRICES. Equipment prices follow the exchange rate; any naira, dollar or
 *     "k" figure would be stale within weeks. Everything is quoted.
 *
 *  2. CLAIMS NOT ON FILE. No brand names (they read as dealership), no
 *     "authorised dealer", "official partner", "certified", "accredited",
 *     "guaranteed" or "N-year warranty".
 *
 *  3. AN INCOMPLETE OFFER. All three tracks exist, each covers both CCTV and
 *     access control, each has an enquiry message; courses, equipment, steps
 *     and the quote checklist are not thin.
 *
 *  4. DEAD LINKS, and a page that is not wired to the data, the services
 *     index or the homepage catalog.
 *
 * Deterministic, offline. Node 22.6+ (type stripping).  node scripts/verify-security.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { knownRoutes } from "./verify-lab.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TRACKS = ["training", "purchase", "installation"];
const PAGE = "app/services/cctv-surveillance/page.tsx";

export const FORBIDDEN = [
  { re: /₦|\bNGN\b|\bnaira\b|\$\s?\d|\d+(?:\.\d+)?\s?k\b|\d{1,3}(?:,\d{3})+/i, why: "a price" },
  {
    re: /hikvision|dahua|uniview|reolink|zkteco|axis|hanwha|ezviz|imou|tp-?link|suprema|hid\b|ubiquiti|unifi/i,
    why: "a brand name",
  },
  { re: /authori[sz]ed|official (?:partner|dealer|distributor)|reseller|distributor/i, why: "a dealer claim" },
  { re: /certifi(?:ed|cate|cation)|accredit/i, why: "a certification claim" },
  { re: /guarantee|\d+[- ]?(?:year|month)s?[- ]warranty|warranty/i, why: "a guarantee or warranty term" },
  { re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, why: "an email address (import it from lib/contact.ts)" },
  { re: /\+?234\d{6,}|\b0[789]\d{9}\b/, why: "a phone number (import it from lib/contact.ts)" },
];

const CCTV = /cctv|camera/i;
const ACCESS = /access control|door|lock|reader/i;

function strings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

export async function loadSecurity(root) {
  return import(pathToFileURL(join(root, "lib/security.ts")).href);
}

/** @returns {string[]} */
export function checkSecurity(data, routes) {
  const problems = [];
  const { SECURITY_TRACKS, COURSES, EQUIPMENT, INSTALL_STEPS, QUOTE_CHECKLIST, RELATED, SERVICE_TITLE } = data;

  if (!/cctv/i.test(SERVICE_TITLE ?? "") || !/access control/i.test(SERVICE_TITLE ?? "")) {
    problems.push(`SERVICE_TITLE "${SERVICE_TITLE}" must name CCTV and access control`);
  }

  const ids = SECURITY_TRACKS.map((t) => t.id);
  for (const id of TRACKS) if (!ids.includes(id)) problems.push(`missing the "${id}" track`);
  const seen = new Set();
  for (const t of SECURITY_TRACKS) {
    const say = (p) => problems.push(`track ${t.id}: ${p}`);
    if (!TRACKS.includes(t.id)) say("unknown track id");
    if (seen.has(t.id)) say("duplicate track id");
    seen.add(t.id);
    for (const f of ["title", "tagline", "summary", "enquiry"]) if (!t[f]) say(`missing ${f}`);
    if (t.points.length < 3) say(`only ${t.points.length} points; needs 3`);
    const text = [t.tagline, t.summary, ...t.points].join(" ");
    if (!CCTV.test(text) && !CCTV.test(t.enquiry)) say("does not mention CCTV or cameras");
    if (!ACCESS.test(text) && !ACCESS.test(t.enquiry)) say("does not mention access control");
    if (t.enquiry && !/cctv/i.test(t.enquiry)) say("enquiry message does not say what it is about");
  }

  if (COURSES.length < 2) problems.push(`only ${COURSES.length} course(s); needs installer and operator`);
  const courseSlugs = new Set();
  for (const c of COURSES) {
    const say = (p) => problems.push(`course ${c.slug}: ${p}`);
    if (!SLUG.test(c.slug)) say("slug is not lowercase-with-hyphens");
    if (courseSlugs.has(c.slug)) say("duplicate slug");
    courseSlugs.add(c.slug);
    for (const f of ["title", "audience", "outcome"]) if (!c[f]) say(`missing ${f}`);
    if (c.modules.length < 5) say(`only ${c.modules.length} modules; needs 5`);
    if (!c.modules.some((m) => CCTV.test(m) || /recorder|nvr|dvr|footage|playback|live view/i.test(m))) say("no CCTV module");
    if (!c.modules.some((m) => ACCESS.test(m) || /card|fingerprint|access log/i.test(m))) say("no access control module");
  }

  const groups = new Set();
  for (const g of EQUIPMENT) {
    if (!SLUG.test(g.slug)) problems.push(`equipment ${g.slug}: slug is not lowercase-with-hyphens`);
    if (groups.has(g.slug)) problems.push(`equipment ${g.slug}: duplicate slug`);
    groups.add(g.slug);
    if (g.items.length < 2) problems.push(`equipment ${g.slug}: only ${g.items.length} item(s); needs 2`);
  }
  const equipment = strings(EQUIPMENT).join(" ");
  if (!/camera/i.test(equipment)) problems.push("equipment lists no cameras");
  if (!/lock|reader/i.test(equipment)) problems.push("equipment lists no access control hardware");

  if (INSTALL_STEPS.length < 4) problems.push(`only ${INSTALL_STEPS.length} install steps; needs 4`);
  const steps = INSTALL_STEPS.map((s) => s.title.toLowerCase()).join(" ");
  if (!/survey/.test(steps)) problems.push("installation has no site survey step");
  if (!/hand ?over/.test(steps)) problems.push("installation has no handover step");
  for (const s of INSTALL_STEPS) if (!s.detail) problems.push(`step ${s.title}: missing detail`);

  if (QUOTE_CHECKLIST.length < 5) problems.push(`quote checklist has ${QUOTE_CHECKLIST.length} items; needs 5`);

  for (const r of RELATED) {
    if (!r.label || !r.detail) problems.push(`related ${r.href}: missing label or detail`);
    if (!r.href.startsWith("/")) problems.push(`related ${r.href} is not internal`);
    else if (!routes.has(r.href.split("#")[0].replace(/\/$/, "") || "/")) {
      problems.push(`related ${r.href} does not resolve to a page`);
    }
  }

  for (const s of strings(data)) {
    for (const { re, why } of FORBIDDEN) if (re.test(s)) problems.push(`"${s.slice(0, 70)}" contains ${why}`);
  }
  return problems;
}

/** The page renders from lib/security.ts and every listing links to it under one name. */
export function checkWiring(root, title) {
  const problems = [];
  const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : "");
  const page = read(PAGE);
  if (!page) return [`${PAGE} missing`];
  if (!page.includes('from "@/lib/security"')) problems.push(`${PAGE} does not import lib/security.ts`);
  for (const id of TRACKS) if (!page.includes(`<section id="${id}"`)) problems.push(`${PAGE} has no #${id} section`);
  if (!page.includes("SERVICE_TITLE")) problems.push(`${PAGE} does not use SERVICE_TITLE`);
  if (/CCTV & Surveillance/.test(page)) problems.push(`${PAGE} still says "CCTV & Surveillance"`);

  const index = read("app/services/page.tsx");
  if (!new RegExp(`title: "${title}",\\s*\\n\\s*description: [^\\n]*\\n\\s*href: "/services/cctv-surveillance"`).test(index)) {
    problems.push(`app/services/page.tsx does not list "${title}" linking to /services/cctv-surveillance`);
  }
  // The /studio services catalogue is the "studio" content document; lib/studio.ts is its seed.
  const catalog = read("lib/studio.ts");
  if (!catalog.includes(`title: "${title}"`)) problems.push(`lib/studio.ts does not list "${title}"`);
  if (!new RegExp(`title: "${title}",(?:(?!title: )[\\s\\S])*?href: "/services/cctv-surveillance"`).test(catalog)) {
    problems.push(`lib/studio.ts does not link "${title}" to /services/cctv-surveillance`);
  }
  for (const [p, src] of [["app/services/page.tsx", index], ["lib/studio.ts", catalog]]) {
    if (/CCTV & Surveillance/.test(src)) problems.push(`${p} still says "CCTV & Surveillance"`);
  }
  if (!/SERVICE_SLUGS = \[[^\]]*"cctv-surveillance"/.test(read("lib/site.ts"))) {
    problems.push('"cctv-surveillance" missing from SERVICE_SLUGS');
  }
  return problems;
}

async function main() {
  const data = await loadSecurity(ROOT);
  const problems = [...checkSecurity(data, knownRoutes(ROOT)), ...checkWiring(ROOT, data.SERVICE_TITLE)];
  if (problems.length > 0) {
    console.error(`verify-security: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(
    `PASS  /services/cctv-surveillance: ${data.SECURITY_TRACKS.length} tracks, ${data.COURSES.length} courses, ` +
      `${data.EQUIPMENT.length} equipment groups, ${data.INSTALL_STEPS.length} install steps, no prices or unbacked claims`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
