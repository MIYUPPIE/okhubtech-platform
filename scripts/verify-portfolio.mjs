#!/usr/bin/env node
/**
 * Gate: the portfolio says only what is on file, and every picture and link
 * on it works.
 *
 * lib/portfolio.ts (or what the PHP API sends for "portfolio" and
 * "portfolio-page") drives /portfolio and every /portfolio/<slug> page. This
 * gate stops the ways that content can go wrong once anyone can edit it:
 *
 *  1. UNSOURCED FIGURES. No "500+" style figure and none of the impact
 *     claims the home page refuses (learners trained, awards, jobs enabled).
 *     The same list, imported from scripts/verify-home.mjs, so the two pages
 *     cannot drift apart. Plus results nobody measured: "hundreds of
 *     farmers", "protected millions", "99.8% accuracy", "revolutionized".
 *     The content contract copies FORBIDDEN to the API.
 *  2. BROKEN PICTURES. Every card picture, page picture and build file is a
 *     file in public/; the share image is a file in public/media/og/.
 *  3. DEAD LINKS. Every href on the index opens a page the site has.
 *  4. DUPLICATES. Slugs and titles are unique; a build file is listed once.
 *  5. HALF-FILLED SECTIONS. Build files come with a heading, and a heading or
 *     note comes with build files.
 *  6. UNKNOWN TOKENS. The index count line uses only PORTFOLIO_TOKENS.
 *  7. WIRING. lib/site.ts PORTFOLIO_SLUGS lists exactly the seed slugs (the
 *     sitemap, the route list and the home numbers band read it), the pages
 *     are rendered by app/portfolio/[slug], and no hand-written page is left
 *     beside it.
 *
 * Deterministic, offline. Node 22.6+ (type stripping).  node scripts/verify-portfolio.mjs
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { UNSOURCED_TEXT } from "./verify-home.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Claims no portfolio text may make. Copied to the API by the content
 * contract, so an admin save refuses them too. On top of the home page's
 * list: results nobody measured ("helped hundreds of farmers", "protected
 * millions", "99.8% accuracy", "revolutionized"). A case study says what the
 * build does; a result needs a source before it goes on the page.
 */
export const FORBIDDEN = [
  ...UNSOURCED_TEXT,
  { re: /\b(?:hundreds|thousands|millions|billions)\b/i, why: "a scale claim with no source (say what the build does, not how many it reached)" },
  { re: /\brevolutioni[sz]|\bgame[- ]?chang|\bworld[- ]class\b|\bindustry[- ]leading\b|\bnew standard\b/i, why: "a superlative with no source" },
  { re: /\d+(?:\.\d+)?\s?% (?:accura|precis|recall|success|uptime)|\b(?:high|99(?:\.\d+)?%)[- ]accura/i, why: "an accuracy or success figure with no published test" },
];

/** Every string in a value, with its path, e.g. ["features[2]", "..."]. */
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
 * The site-wide em dash ban (scripts/verify-no-emdash.mjs). The contract
 * applies it to every collection as a global rule, so it is checked here but
 * not exported in FORBIDDEN.
 */
const EM_DASH = { re: /\u2014/, why: "an em dash" };

function claims(value, say) {
  for (const [path, text] of strings(value)) {
    for (const { re, why } of [...FORBIDDEN, EM_DASH]) {
      const m = text.match(re);
      if (m) say(`${path}: ${why} ("${m[0]}")`);
    }
  }
}

export async function loadPortfolio(root = ROOT) {
  return import(pathToFileURL(join(root, "lib/portfolio.ts")).href);
}

/** A default env for the real repository: files are looked up in public/. */
export function repoEnv(root = ROOT) {
  return {
    fileExists: (publicPath) => existsSync(join(root, "public", publicPath)),
    ogExists: (slug) => existsSync(join(root, "public/media/og", `${slug}.png`)),
  };
}

/**
 * The "portfolio" collection.
 * @param {readonly import("../lib/portfolio").PortfolioItem[]} items
 * @param {{ fileExists: (publicPath: string) => boolean, ogExists: (slug: string) => boolean }} env
 * @returns {string[]}
 */
export function checkPortfolio(items, env) {
  const problems = [];
  if (!Array.isArray(items) || items.length === 0) return ["no portfolio items"];
  const slugs = new Set();
  const titles = new Set();

  for (const it of items) {
    const say = (p) => problems.push(`${it.slug}: ${p}`);
    if (!SLUG.test(it.slug ?? "")) say("slug is not lowercase-with-hyphens");
    if (slugs.has(it.slug)) say("duplicate slug");
    slugs.add(it.slug);
    const title = (it.title ?? "").trim().toLowerCase();
    if (titles.has(title)) say(`title "${it.title}" is used by another project`);
    titles.add(title);

    const tags = (it.tags ?? []).map((t) => t.toLowerCase());
    if (new Set(tags).size !== tags.length) say("a tag is listed twice");

    const pictures = [
      ["card.src", it.card?.src],
      ["image.src", it.image?.src],
      ...(it.artifacts ?? []).map((a, i) => [`artifacts[${i}].src`, a.src]),
    ];
    for (const [where, src] of pictures) {
      if (typeof src !== "string" || !src.startsWith("/")) say(`${where} is not a path under public/`);
      else if (!env.fileExists(src)) say(`${where} ${src} is not in public/`);
    }
    const artifactSrcs = (it.artifacts ?? []).map((a) => a.src);
    if (new Set(artifactSrcs).size !== artifactSrcs.length) say("a build file is listed twice");

    const hasArtifacts = artifactSrcs.length > 0;
    if (hasArtifacts && !it.artifactsHeading) say("build files need a heading (artifactsHeading)");
    if (!hasArtifacts && (it.artifactsHeading !== undefined || it.artifactsNote !== undefined)) {
      say("a build files heading or note with no build files");
    }

    if (!it.seo?.ogSlug || !env.ogExists(it.seo.ogSlug)) say(`share image media/og/${it.seo?.ogSlug}.png does not exist`);

    claims(it, say);
  }
  return problems;
}

/**
 * The "portfolio-page" document.
 * @param {import("../lib/portfolio").PortfolioPageContent} doc
 * @param {Set<string>} routes known routes without a trailing slash, e.g. "/contact"
 * @param {readonly string[]} tokens the names in PORTFOLIO_TOKENS
 * @returns {string[]}
 */
export function checkPortfolioPage(doc, routes, tokens) {
  const problems = [];
  const known = new Set(tokens);
  claims(doc, (p) => problems.push(p));
  for (const [path, value] of strings(doc)) {
    for (const [, name] of value.matchAll(/\{([^{}]*)\}/g)) {
      if (!known.has(name)) problems.push(`${path}: {${name}} is not a known value; use one of ${[...known].map((t) => `{${t}}`).join(", ")}`);
    }
    if (path.endsWith(".href") && !routes.has(pathOf(value))) problems.push(`${path}: ${value} is not a page on the site`);
  }
  for (const section of ["hero", "cta"]) {
    const a = doc[section]?.primary?.href;
    const b = doc[section]?.secondary?.href;
    if (a && b && pathOf(a) === pathOf(b)) problems.push(`${section}: both buttons open the same page`);
  }
  return problems;
}

/** 7: the routes, the slug list and the page files agree. */
export function checkWiring(root, seedSlugs) {
  const problems = [];
  const site = readFileSync(join(root, "lib/site.ts"), "utf8");
  const listed = [...(site.match(/PORTFOLIO_SLUGS = \[([\s\S]*?)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const seed = new Set(seedSlugs);
  for (const s of listed) if (!seed.has(s)) problems.push(`lib/site.ts PORTFOLIO_SLUGS lists "${s}", which lib/portfolio.ts does not have`);
  for (const s of seed) if (!listed.includes(s)) problems.push(`lib/portfolio.ts has "${s}", missing from lib/site.ts PORTFOLIO_SLUGS`);

  for (const file of ["app/portfolio/[slug]/page.tsx", "app/portfolio/view/page.tsx", "app/portfolio/page.tsx"]) {
    if (!existsSync(join(root, file))) problems.push(`${file} missing`);
  }
  const dir = join(root, "app/portfolio");
  if (existsSync(dir)) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && seed.has(entry.name)) {
        problems.push(`app/portfolio/${entry.name}/ is a hand-written page; the [slug] route renders it from lib/portfolio.ts`);
      }
    }
  }
  if (existsSync(join(root, "app/api/portfolio"))) {
    problems.push("app/api/portfolio is back: it served a hard-coded copy of the list; the PHP API serves the portfolio");
  }
  return problems;
}

async function main() {
  const { knownRoutes } = await import("./verify-lab.mjs");
  const mod = await loadPortfolio(ROOT);
  const problems = [
    ...checkPortfolio(mod.PORTFOLIO, repoEnv(ROOT)),
    ...checkPortfolioPage(mod.PORTFOLIO_PAGE, knownRoutes(ROOT), Object.keys(mod.PORTFOLIO_TOKENS)),
    ...checkWiring(ROOT, mod.PORTFOLIO.map((p) => p.slug)),
  ];
  if (problems.length > 0) {
    console.error(`verify-portfolio: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  const files = mod.PORTFOLIO.filter((p) => (p.artifacts?.length ?? 0) > 0).length;
  console.log(`PASS  /portfolio: ${mod.PORTFOLIO.length} projects (${files} with build files), pictures on disk, links resolve, no unsourced figures`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
