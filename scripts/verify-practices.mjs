#!/usr/bin/env node
/**
 * Gate: the four practice pages (AI, web, data, robotics) show real work and
 * claim nothing more.
 *
 * lib/practices.ts names products and portfolio pages by slug. A slug that
 * stops resolving renders a silently missing card; a portfolio title that
 * drifts from the page's own title misnames the work; an image path that does
 * not exist ships a broken picture. The retired pages these replaced claimed
 * "9 custom LLMs", "42 edge sites", "100% responsible AI", "14 data lakes" and
 * "280+ real-time pipelines"; figures like those are blocked here.
 *
 * Also checks the wiring: each practice is a /services/ page in SERVICE_SLUGS,
 * its page file renders it through PracticePage, and its share card exists.
 *
 * Deterministic, offline. Node 22.6+ (type stripping).  node scripts/verify-practices.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IDS = ["ai", "web", "data", "robotics"];

export const FORBIDDEN = [
  { re: /\b\d+(?:\.\d+)?\s?%/, why: "a percentage" },
  { re: /\b\d[\d,]*\+(?!\w)/, why: 'an "N+" figure' },
  { re: /sovereign|defen[cs]e|ministr|world-class|cutting-edge|state-of-the-art|luxury-grade|data lakes?/i, why: "a claim with nothing on file behind it" },
];

function strings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

export async function loadPractices(root) {
  return import(pathToFileURL(join(root, "lib/practices.ts")).href);
}

export function productSlugs(root) {
  return new Set([...readFileSync(join(root, "lib/products.ts"), "utf8").matchAll(/\n    slug: "([^"]+)"/g)].map((m) => m[1]));
}

/**
 * The title a portfolio project has in lib/portfolio.ts (its card, page
 * heading and <title>), or null when there is no such project.
 */
export function portfolioTitle(root, slug) {
  const p = join(root, "lib/portfolio.ts");
  if (!existsSync(p)) return null;
  const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return readFileSync(p, "utf8").match(new RegExp(`\\n    slug: "${escaped}",\\n    title: "([^"]+)"`))?.[1] ?? null;
}

/**
 * @param env {{ products: Set<string>, titleOf: (slug: string) => string | null, fileExists: (publicPath: string) => boolean }}
 * @returns {string[]}
 */
export function checkPractices(practices, env) {
  const problems = [];
  const ids = practices.map((p) => p.id);
  for (const id of IDS) if (!ids.includes(id)) problems.push(`missing the "${id}" practice`);
  const seenIds = new Set();
  const paths = new Set();

  for (const pr of practices) {
    const say = (m) => problems.push(`${pr.id}: ${m}`);
    if (seenIds.has(pr.id)) say("duplicate practice id");
    seenIds.add(pr.id);
    if (!/^\/services\/[a-z0-9-]+$/.test(pr.path)) say(`path ${pr.path} is not a /services/ page`);
    if (paths.has(pr.path)) say(`path ${pr.path} is used twice`);
    paths.add(pr.path);
    for (const f of ["title", "headline", "intro", "enquiry", "ogSlug", "stepsTitle"]) if (!pr[f]) say(`missing ${f}`);
    const n = pr.description.length;
    if (n < 70 || n > 160) say(`description is ${n} characters; want 70 to 160`);
    if (pr.groups.length < 1) say("no groups of work");
    if (pr.steps.length < 3) say("fewer than 3 steps");
    if (pr.learn.length < 1) say("no where-next links");

    const groupSlugs = new Set();
    let work = 0;
    for (const g of pr.groups) {
      const gsay = (m) => say(`${g.slug}: ${m}`);
      if (!SLUG.test(g.slug)) gsay("slug is not lowercase-with-hyphens");
      if (groupSlugs.has(g.slug)) gsay("duplicate group slug");
      groupSlugs.add(g.slug);
      if (!g.title || !g.summary) gsay("missing title or summary");
      if (g.work.length === 0) gsay("shows no work");
      const seenWork = new Set();
      for (const w of g.work) {
        work++;
        const key = `${w.kind}:${w.slug}`;
        if (seenWork.has(key)) gsay(`${key} listed twice`);
        seenWork.add(key);
        if (w.kind === "product") {
          if (!env.products.has(w.slug)) gsay(`product "${w.slug}" is not in lib/products.ts`);
        } else if (w.kind === "portfolio") {
          const t = env.titleOf(w.slug);
          if (t === null) gsay(`portfolio "${w.slug}" has no page`);
          else if (t !== w.title) gsay(`portfolio "${w.slug}" is titled "${t}" on its page, not "${w.title}"`);
          if (w.image !== undefined && !env.fileExists(w.image)) gsay(`image ${w.image} is not in public/`);
        } else {
          gsay(`unknown work kind "${w.kind}"`);
        }
      }
    }
    if (work < 3) say(`only ${work} pieces of work; needs 3`);
  }

  for (const s of strings(practices)) {
    for (const { re, why } of FORBIDDEN) if (re.test(s)) problems.push(`"${s.slice(0, 70)}" contains ${why}`);
  }
  return problems;
}

/** Each practice is a real /services/ route, rendered by PracticePage, with a share card. */
export function checkWiring(root, practices) {
  const problems = [];
  const site = readFileSync(join(root, "lib/site.ts"), "utf8");
  const services = [...(site.match(/SERVICE_SLUGS = \[([\s\S]*?)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  for (const pr of practices) {
    const slug = pr.path.replace("/services/", "");
    if (!services.includes(slug)) problems.push(`${pr.id}: "${slug}" is not in SERVICE_SLUGS`);
    const file = join(root, "app/services", slug, "page.tsx");
    if (!existsSync(file)) {
      problems.push(`${pr.id}: app/services/${slug}/page.tsx missing`);
      continue;
    }
    const src = readFileSync(file, "utf8");
    if (!src.includes(`practiceById("${pr.id}")`) || !src.includes("<PracticePage")) {
      problems.push(`${pr.id}: app/services/${slug}/page.tsx does not render practiceById("${pr.id}") through PracticePage`);
    }
    if (!existsSync(join(root, "public/media/og", `${pr.ogSlug}.png`))) {
      problems.push(`${pr.id}: share card public/media/og/${pr.ogSlug}.png missing; run npm run media`);
    }
  }
  return problems;
}

async function main() {
  const { PRACTICES } = await loadPractices(ROOT);
  const env = {
    products: productSlugs(ROOT),
    titleOf: (s) => portfolioTitle(ROOT, s),
    fileExists: (p) => existsSync(join(ROOT, "public", p)),
  };
  const problems = [...checkPractices(PRACTICES, env), ...checkWiring(ROOT, PRACTICES)];
  if (problems.length > 0) {
    console.error(`verify-practices: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`PASS  ${PRACTICES.length} practice pages show only real work, no unsourced figures`);
  for (const p of PRACTICES) {
    const n = p.groups.reduce((a, g) => a + g.work.length, 0);
    console.log(`      ${p.path}: ${p.groups.length} group(s), ${n} pieces of work`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
