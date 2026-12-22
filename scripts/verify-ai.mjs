#!/usr/bin/env node
/**
 * Gate: the AI page shows real work and claims nothing more.
 *
 * lib/ai.ts names products and portfolio pages by slug. A slug that stops
 * resolving renders a silently missing card; a portfolio title that drifts
 * from the page's own title misnames the work. The old /ai page carried
 * "9 custom LLMs", "42 edge sites" and "100% responsible AI" with no source;
 * figures like those are blocked here.
 *
 * Deterministic, offline. Node 22.6+ (type stripping).  node scripts/verify-ai.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const FORBIDDEN = [
  { re: /\b\d+(?:\.\d+)?\s?%/, why: "a percentage" },
  { re: /\b\d[\d,]*\+(?!\w)/, why: 'an "N+" figure' },
  { re: /sovereign|defen[cs]e|ministr|world-class|cutting-edge|state-of-the-art/i, why: "a claim with nothing on file behind it" },
];

function strings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

export async function loadAi(root) {
  return import(pathToFileURL(join(root, "lib/ai.ts")).href);
}

export function productSlugs(root) {
  return new Set([...readFileSync(join(root, "lib/products.ts"), "utf8").matchAll(/\n    slug: "([^"]+)"/g)].map((m) => m[1]));
}

/** The <title> short form a portfolio page sets for itself, or null. */
export function portfolioTitle(root, slug) {
  const p = join(root, "app/portfolio", slug, "page.tsx");
  if (!existsSync(p)) return null;
  return readFileSync(p, "utf8").match(/^\s*title: "([^"]+)"/m)?.[1] ?? null;
}

/** @returns {string[]} */
export function checkAi(ai, products, titleOf) {
  const problems = [];
  if (ai.AI_PATH !== "/services/ai-machine-learning") problems.push(`AI_PATH is ${ai.AI_PATH}`);
  const n = ai.AI_DESCRIPTION.length;
  if (n < 70 || n > 160) problems.push(`AI_DESCRIPTION is ${n} characters; want 70 to 160`);
  if (ai.CAPABILITIES.length < 3) problems.push(`only ${ai.CAPABILITIES.length} capabilities`);

  const seen = new Set();
  for (const c of ai.CAPABILITIES) {
    const say = (p) => problems.push(`${c.slug}: ${p}`);
    if (!SLUG.test(c.slug)) say("slug is not lowercase-with-hyphens");
    if (seen.has(c.slug)) say("duplicate slug");
    seen.add(c.slug);
    if (!c.title || !c.summary) say("missing title or summary");
    if (c.products.length + c.portfolio.length === 0) say("shows no work");
    for (const s of c.products) if (!products.has(s)) say(`product "${s}" is not in lib/products.ts`);
    for (const p of c.portfolio) {
      const t = titleOf(p.slug);
      if (t === null) say(`portfolio "${p.slug}" has no page`);
      else if (t !== p.title) say(`portfolio "${p.slug}" is titled "${t}" on its page, not "${p.title}"`);
    }
  }
  if (ai.AI_STEPS.length < 3) problems.push("fewer than 3 project steps");

  for (const s of strings(ai)) {
    for (const { re, why } of FORBIDDEN) if (re.test(s)) problems.push(`"${s.slice(0, 70)}" contains ${why}`);
  }
  return problems;
}

async function main() {
  const ai = await loadAi(ROOT);
  const problems = checkAi(ai, productSlugs(ROOT), (s) => portfolioTitle(ROOT, s));
  if (problems.length > 0) {
    console.error(`verify-ai: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  const work = ai.CAPABILITIES.reduce((n, c) => n + c.products.length + c.portfolio.length, 0);
  console.log(`PASS  ${ai.AI_PATH}: ${ai.CAPABILITIES.length} capabilities, ${work} pieces of real work, no unsourced figures`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
