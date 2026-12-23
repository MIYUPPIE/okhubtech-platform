#!/usr/bin/env node
/**
 * Gate: the 3D home page still works when the 3D does not.
 *
 * The home page is a WebGL office. That is a presentation layer over content
 * that has to stand on its own, because four sizeable audiences never see the
 * canvas at all: crawlers, anyone with JavaScript off, anyone whose browser or
 * driver blocks WebGL, and anyone on a machine where the context fails to
 * create. For every one of them the exported HTML is the entire page.
 *
 * Four failures this exists to prevent, in the order they are most likely:
 *
 *  1. HOLLOWING OUT — the copy or the station links drift into the canvas
 *     (a 3D text mesh, a runtime-built menu) and the exported HTML becomes a
 *     div with a script tag. Checked by counting rendered words and asserting
 *     every station's label and href are in the markup.
 *
 *  2. SSR LEAK — someone drops the `ssr: false` on the dynamic import. R3F
 *     cannot render on the server, and `next build` would fail loudly, but a
 *     <canvas> in the exported HTML is the earlier, quieter symptom.
 *
 *  3. A BROKEN DOOR — a station points at a route that no longer exists. Every
 *     href is resolved against the actual export, not against a route table.
 *
 *  4. AN UNDONE MOVE — the sections that moved to /studio get copied back onto
 *     the home page instead of moved, so the same markup ships twice and the
 *     front door goes back to being a robotics-and-training page. Checked from
 *     both ends: /studio must carry them and / must not.
 *
 * Deterministic, offline, no dependencies. Run after `next build`.
 *   node scripts/verify-home.mjs [outDir] [root]
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const STATIONS_FILE = "components/office3d/stations.ts";
const HOME_FILE = "app/page.tsx";
/** The page and the client component that renders its sections. */
const HOME_SOURCES = [HOME_FILE, "components/home/HomePage.tsx"];

/**
 * Rendered words the home page must carry with no JavaScript at all.
 *
 * The real page renders a little over 350; this floor is well under that so
 * ordinary copy edits do not trip it, and well over the ~40 words a hollowed
 * out canvas shell would leave behind.
 */
const MIN_WORDS = 180;

/**
 * Sections that moved to /studio. On the home page each is identified by
 * text it renders (`marker`); on /studio by the element id it renders
 * (`studioId`), because the studio's words are an admin-editable content
 * document and may be reworded. The hero has no id of its own: it is the
 * page's one <h1>.
 */
const MOVED_SECTIONS = [
  { name: "build log", marker: "Build log", studioId: "build-log" },
  { name: "showreel", marker: "In the classroom", studioId: "showreel" },
  // Not "4IR Bootcamp": the training-floor station blurb names the cohort on
  // the home page quite legitimately. This is the teaser's own line.
  { name: "bootcamp teaser", marker: "Six builds this cohort", studioId: "bootcamp-teaser" },
  { name: "impact metrics", marker: "Impact Metrics", studioId: "impact" },
  { name: "hero", marker: "build the machines", studioId: null },
];

/**
 * Section components that must no longer be imported by the home page.
 *
 * ReelsSection is deliberately absent: it was never exclusive to the old home
 * page - /portfolio has always carried it - and the front door showing the
 * three most recent reels is a different job from /studio's full build log.
 */
const MOVED_COMPONENTS = [
  "HeroSection",
  "BuildLogSection",
  "ShowreelSection",
  "BootcampSection",
  "ImpactSection",
];

const problem = (where, detail) => ({ where, detail });

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

/** Visible text of a page, with script and style content removed. */
export function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Pulls the station list out of the TypeScript source without a compiler.
 *
 * Each entry is an object literal with `id`, `label`, `href` and `cta` string
 * fields, which is a stable enough shape to regex. Returning nothing is itself
 * a failure below, so a restructure of the file cannot silently pass.
 */
export function readStations(root) {
  const src = readFileSync(join(root, STATIONS_FILE), "utf8");
  const body = src.slice(src.indexOf("export const STATIONS"));
  const stations = [];
  for (const block of body.split(/\n  \{\n/).slice(1)) {
    const field = (name) => block.match(new RegExp(`\\b${name}: "((?:[^"\\\\]|\\\\.)*)"`))?.[1];
    const id = field("id");
    if (!id) continue;
    stations.push({ id, label: field("label"), href: field("href"), cta: field("cta") });
  }
  return stations;
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

/** 1 and 2: the home page carries its own content, and ships no canvas. */
export function checkHome(html, stations) {
  const problems = [];
  const text = textOf(html);
  const words = text.split(" ").filter(Boolean).length;

  if (words < MIN_WORDS) {
    problems.push(
      problem("/", `renders only ${words} words without JavaScript; expected at least ${MIN_WORDS}`),
    );
  }

  const h1s = html.match(/<h1[\s>]/gi) ?? [];
  if (h1s.length !== 1) {
    problems.push(problem("/", `has ${h1s.length} <h1> elements; a page needs exactly one`));
  }

  if (/<canvas[\s>]/i.test(html)) {
    problems.push(
      problem("/", "a <canvas> is in the exported HTML: the scene lost its `ssr: false` and is being server rendered"),
    );
  }

  if (stations.length < 4) {
    problems.push(problem(STATIONS_FILE, `parsed only ${stations.length} stations; the file shape changed`));
  }

  for (const station of stations) {
    if (!station.label || !text.includes(station.label)) {
      problems.push(problem("/", `station "${station.id}" label is not in the rendered text`));
    }
    // trailingSlash: true is set in next.config.ts, so every internal href is
    // written with one. An href without it would 301 on every click.
    if (!station.href || !html.includes(`href="${station.href}/"`)) {
      problems.push(
        problem("/", `station "${station.id}" has no <a href="${station.href}/"> in the markup`),
      );
    }
  }

  // The two top-level routes with no station of their own still have to be
  // reachable from the front door.
  for (const href of ["/about", "/services", "/studio"]) {
    if (!html.includes(`href="${href}/"`)) {
      problems.push(problem("/", `nothing on the home page links to ${href}`));
    }
  }

  return problems;
}

/** 4a: the home page no longer renders the sections that moved. */
export function checkMoveHome(homeHtml, homeSource) {
  const problems = [];
  const text = textOf(homeHtml);
  for (const { name, marker } of MOVED_SECTIONS) {
    if (text.includes(marker)) {
      problems.push(
        problem("/", `still renders the ${name} section ("${marker}"); it belongs to /studio now`),
      );
    }
  }
  for (const component of MOVED_COMPONENTS) {
    if (new RegExp(`\\b${component}\\b`).test(homeSource)) {
      problems.push(
        problem(HOME_FILE, `still references ${component}; that section moved to app/studio/page.tsx`),
      );
    }
  }
  return problems;
}

/** 4b: /studio carries every section that left the home page. */
export function checkStudio(html) {
  const problems = [];
  if (html === null) {
    return [problem("/studio", "out/studio/index.html does not exist")];
  }
  for (const { name, studioId } of MOVED_SECTIONS) {
    const found = studioId === null ? /<h1[\s>]/i.test(html) : html.includes(`id="${studioId}"`);
    if (!found) {
      problems.push(problem("/studio", `is missing the ${name} section (looked for ${studioId === null ? "its <h1>" : `id="${studioId}"`})`));
    }
  }
  return problems;
}

/** 3: every station href resolves to a real page in the export. */
export function checkTargets(outDir, stations) {
  const problems = [];
  for (const station of stations) {
    if (!station.href) continue;
    const page = join(outDir, station.href.replace(/^\//, ""), "index.html");
    if (!existsSync(page)) {
      problems.push(
        problem(STATIONS_FILE, `station "${station.id}" points at ${station.href}, which has no ${page}`),
      );
    }
  }
  return problems;
}

/**
 * 5: the home page sells. A buyer can reach CCTV and access control and all
 * three of its tracks, can message OKHub in one tap, and is never shown a
 * number nothing on file backs.
 *
 * The staged redesign this replaced showed "500+ learners trained", "120+
 * projects", "15+ awards" and "10+ partners", and the older ImpactSection
 * "5,200 jobs enabled". None has a source. Every figure on the page now comes
 * from a data file; a "N+" figure or one of those labels coming back is the
 * symptom this catches.
 */
export const UNSOURCED_COMPONENTS = ["DynamicProof", "ImpactSection"];
/** Claims the rendered home page must never make. */
export const UNSOURCED_TEXT = [
  { re: /\b\d[\d,]*\+(?![\w])/, why: 'an "N+" figure' },
  { re: /learners trained|students trained|awards? won|\bawards\b|industry partners|jobs enabled|communities impacted/i, why: "an unsourced impact claim" },
];

/**
 * The rules for the "home" document's copy, before tokens are filled. The
 * content contract (scripts/content/build-contract.mjs) copies this list to
 * the PHP API, so every admin save runs it too. On top of the page rules, a
 * typed price is refused: prices come from {kitFrom} and {nfcFrom}.
 */
export const FORBIDDEN = [
  ...UNSOURCED_TEXT,
  { re: /(?:₦|\bN)\s?\d[\d,]*/, why: "a typed naira price (use {kitFrom} or {nfcFrom})" },
];
const SECURITY_ROUTE = "/services/cctv-surveillance/";
const SECURITY_TRACKS = ["training", "purchase", "installation"];

export function checkConversion(html, homeSource) {
  const problems = [];
  const text = textOf(html);

  if (!html.includes(`href="${SECURITY_ROUTE}"`)) {
    problems.push(problem("/", `does not link to ${SECURITY_ROUTE} (CCTV and access control)`));
  }
  for (const id of SECURITY_TRACKS) {
    if (!html.includes(`href="${SECURITY_ROUTE}#${id}"`)) {
      problems.push(problem("/", `does not link to the CCTV and access control ${id} section`));
    }
  }
  if (!/access control/i.test(text)) problems.push(problem("/", 'never says "access control"'));
  if (!/href="https:\/\/wa\.me\//.test(html)) problems.push(problem("/", "has no WhatsApp link"));
  if (!/href="tel:/.test(html)) problems.push(problem("/", "has no phone link"));

  for (const { re, why } of UNSOURCED_TEXT) {
    const m = text.match(re);
    if (m) problems.push(problem("/", `shows ${why}: "${m[0]}"`));
  }
  for (const component of UNSOURCED_COMPONENTS) {
    if (new RegExp(`\\b${component}\\b`).test(homeSource)) {
      problems.push(problem(HOME_FILE, `uses ${component}, whose numbers have no source`));
    }
  }
  // The <h1> must ship in the HTML, not arrive from an API after load:
  // crawlers index the first, and a swapped headline shifts the layout.
  if (/PHP_API_URL|fetch\(/.test(homeSource)) {
    problems.push(
      problem(HOME_FILE, "fetches content directly; use getContent and useLiveContent, which check it against the contract and gates"),
    );
  }

  // FAQ structured data must match questions the page actually shows.
  for (const block of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    let data;
    try {
      data = JSON.parse(block[1]);
    } catch {
      continue;
    }
    if (data["@type"] !== "FAQPage") continue;
    for (const q of data.mainEntity ?? []) {
      if (!text.includes(q.name)) problems.push(problem("/", `FAQ schema question "${q.name}" is not on the page`));
    }
  }
  return problems;
}

/** /studio is a real route as far as the sitemap and the route table know. */
/** Every string in a value, with its path, e.g. ["faq.items[2].a", "..."]. */
function strings(value, path = "") {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  }
  return [];
}

const pathOf = (href) => href.split("#")[0].replace(/(.)\/$/, "$1");

/**
 * The "home" document (lib/home.ts, or what the PHP API sends) before the
 * build uses it.
 * @param {import("../lib/home").HomeContent} doc
 * @param {Set<string>} routes known routes without a trailing slash, e.g. "/contact"
 * @param {readonly string[]} tokens the names in HOME_TOKENS
 * @returns {string[]}
 */
export function checkHomeDocument(doc, routes, tokens) {
  const problems = [];
  const known = new Set(tokens);
  for (const [path, value] of strings(doc)) {
    for (const { re, why } of FORBIDDEN) {
      const m = value.match(re);
      if (m) problems.push(`${path}: ${why} ("${m[0]}")`);
    }
    for (const [, name] of value.matchAll(/\{([^{}]*)\}/g)) {
      if (!known.has(name)) problems.push(`${path}: {${name}} is not a known value; use one of ${[...known].map((t) => `{${t}}`).join(", ")}`);
    }
    if (path.endsWith(".href") || path === "href") {
      if (!routes.has(pathOf(value))) problems.push(`${path}: ${value} is not a page on the site`);
    }
  }

  const dupes = (label, values) => {
    const seen = new Set();
    for (const v of values) {
      if (seen.has(v)) problems.push(`${label}: "${v}" appears twice`);
      seen.add(v);
    }
  };
  const hero = doc.hero ?? {};
  if (hero.primary?.href && pathOf(hero.primary.href) === pathOf(hero.secondary?.href ?? "")) {
    problems.push("hero: both buttons open the same page");
  }
  dupes("audiences", (doc.audiences?.items ?? []).map((a) => a.id));
  for (const [i, a] of (doc.audiences?.items ?? []).entries()) dupes(`audiences.items[${i}].links`, a.links.map((l) => l.href));
  dupes("shop.offers", (doc.shop?.offers ?? []).map((o) => o.href));
  dupes("proof.items", (doc.proof?.items ?? []).map((p) => p.label));
  dupes("practices.items", (doc.practices?.items ?? []).map((p) => p.href));
  dupes("faq.items", (doc.faq?.items ?? []).map((f) => f.q));
  dupes("cta.readFirst", (doc.cta?.readFirst ?? []).map((l) => l.href));

  const band = doc.security ?? {};
  if (!/access control/i.test([band.kicker, band.title, band.summary, band.buttonLabel].join(" "))) {
    problems.push('security: the band must say "access control" (it is the service people search for)');
  }
  return problems;
}

export function checkRouting(root) {
  const problems = [];
  const site = readFileSync(join(root, "lib/site.ts"), "utf8");
  if (!/STANDALONE_PAGES = \[[^\]]*"studio"/.test(site)) {
    problems.push(
      problem("lib/site.ts", '"studio" is missing from STANDALONE_PAGES, so /studio is not in the sitemap'),
    );
  }
  return problems;
}

export function findProblems(root, outDir) {
  const stations = readStations(root);
  const read = (rel) => (existsSync(join(outDir, rel)) ? readFileSync(join(outDir, rel), "utf8") : null);
  const home = read("index.html");
  if (home === null) {
    return [problem("/", `${join(outDir, "index.html")} does not exist; run next build first`)];
  }
  const homeSource = HOME_SOURCES.filter((f) => existsSync(join(root, f)))
    .map((f) => readFileSync(join(root, f), "utf8"))
    .join("\n");

  return [
    ...checkHome(home, stations),
    ...checkConversion(home, homeSource),
    ...checkMoveHome(home, homeSource),
    ...checkStudio(read("studio/index.html")),
    ...checkTargets(outDir, stations),
    ...checkRouting(root),
  ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const outDir = process.argv[2] ?? "out";
  const root = process.argv[3] ?? ROOT;
  const problems = findProblems(root, outDir);

  if (problems.length === 0) {
    const stations = readStations(root);
    const words = textOf(readFileSync(join(outDir, "index.html"), "utf8")).split(" ").length;
    console.log("PASS  home page works without WebGL");
    console.log(`      ${words} words and ${stations.length} station links in the exported HTML, no <canvas>`);
    console.log(`      stations: ${stations.map((s) => `${s.label} -> ${s.href}`).join(", ")}`);
    console.log(`      ${MOVED_SECTIONS.length} moved sections found on /studio and absent from /`);
    process.exit(0);
  }

  console.error(`FAIL  ${problems.length} home page problem(s)`);
  for (const { where, detail } of problems) console.error(`  ${where}: ${detail}`);
  process.exit(1);
}
