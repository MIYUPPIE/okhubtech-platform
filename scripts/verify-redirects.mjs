#!/usr/bin/env node
/**
 * Gate: a retired route is redirected, gone, and unlinked.
 *
 * REDIRECTS in lib/site.ts lists routes that were merged into another page.
 * Retiring a route has four parts, and skipping any one of them costs search
 * ranking or sends a visitor to a 404:
 *
 *  1. A 301 in public/.htaccess (the host is Apache/LiteSpeed; a static export
 *     has no server of its own to redirect with). Rules and list must match
 *     both ways: no rule without an entry, no entry without a rule.
 *  2. The target is a page the site exports.
 *  3. The old route is not a page any more: not in the route lists, no
 *     app/ directory, and after a build no out/<route>/index.html and no
 *     sitemap entry.
 *  4. Nothing on the site links to the old route; every link goes straight
 *     to the target instead of through a redirect hop.
 *
 * Deterministic, offline.  node scripts/verify-redirects.mjs [root]
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { knownRoutes } from "./verify-lab.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const MARKER = "# Retired routes.";

/** REDIRECTS from lib/site.ts, read without executing TypeScript. */
export function readRedirects(root) {
  const site = readFileSync(join(root, "lib/site.ts"), "utf8");
  const block = site.match(/export const REDIRECTS[^=]*=\s*\[([\s\S]*?)\n\];/)?.[1] ?? "";
  return [...block.matchAll(/\{\s*from:\s*"([^"]+)",\s*to:\s*"([^"]+)"\s*\}/g)].map((m) => ({ from: m[1], to: m[2] }));
}

/** The 301 rules in the retired-routes block of an .htaccess. */
export function readRules(htaccess) {
  const at = htaccess.indexOf(MARKER);
  if (at < 0) return null;
  const rest = htaccess.slice(at).split(/\n\s*\n/)[0];
  return [...rest.matchAll(/^\s*RewriteRule \^(\S+?)\/\?\$ (\S+) \[R=301,L\]\s*$/gm)].map((m) => ({
    from: `/${m[1].replace(/\\(.)/g, "$1")}`,
    to: m[2].replace(/\/$/, ""),
  }));
}

function* sourceFiles(root) {
  const stack = ["app", "components", "lib"].map((d) => join(root, d));
  while (stack.length) {
    const p = stack.pop();
    if (!existsSync(p)) continue;
    if (statSync(p).isDirectory()) stack.push(...readdirSync(p).map((e) => join(p, e)));
    else if (/\.(tsx?|mjs)$/.test(p)) yield p;
  }
}

/** @returns {string[]} */
export function checkRedirects(root, redirects, routes, htaccess) {
  const problems = [];
  if (redirects.length === 0) return problems;

  const rules = readRules(htaccess);
  if (rules === null) {
    problems.push(`public/.htaccess has no "${MARKER}" block`);
  } else {
    for (const r of redirects) {
      if (!rules.some((x) => x.from === r.from && x.to === r.to)) {
        problems.push(`public/.htaccess has no 301 from ${r.from} to ${r.to}/`);
      }
    }
    for (const x of rules) {
      if (!redirects.some((r) => r.from === x.from)) problems.push(`public/.htaccess redirects ${x.from}, which REDIRECTS does not list`);
    }
  }

  const froms = new Set();
  for (const r of redirects) {
    if (froms.has(r.from)) problems.push(`${r.from} is listed twice`);
    froms.add(r.from);
    if (!routes.has(r.to)) problems.push(`${r.from} redirects to ${r.to}, which is not a page`);
    if (redirects.some((x) => x.from === r.to)) problems.push(`${r.from} redirects to ${r.to}, which is itself redirected`);
    if (routes.has(r.from)) problems.push(`${r.from} is retired but still in the route lists`);
    if (existsSync(join(root, "app", r.from, "page.tsx"))) problems.push(`${r.from} is retired but app${r.from}/page.tsx exists`);
  }

  for (const file of sourceFiles(root)) {
    const rel = relative(root, file);
    if (rel === "lib/site.ts") continue;
    const src = readFileSync(file, "utf8");
    for (const r of redirects) {
      const esc = r.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`["'\`]${esc}/?(?:["'\`#?])`).test(src)) {
        problems.push(`${rel} links to ${r.from}; link to ${r.to} directly`);
      }
    }
  }
  return problems;
}

/** After a build: the old routes were not exported and are not in the sitemap. */
export function checkExport(root, outDir, redirects) {
  const problems = [];
  if (!existsSync(outDir)) return problems;
  const sitemap = existsSync(join(outDir, "sitemap.xml")) ? readFileSync(join(outDir, "sitemap.xml"), "utf8") : "";
  for (const r of redirects) {
    if (existsSync(join(outDir, r.from, "index.html"))) problems.push(`out${r.from}/index.html was exported; the 301 would never be reached`);
    if (sitemap.includes(`${r.from}/</loc>`)) problems.push(`sitemap.xml still lists ${r.from}/`);
  }
  const shipped = join(outDir, ".htaccess");
  if (existsSync(shipped) && readFileSync(shipped, "utf8") !== readFileSync(join(root, "public/.htaccess"), "utf8")) {
    problems.push("out/.htaccess differs from public/.htaccess");
  }
  return problems;
}

async function main() {
  const root = process.argv[2] ?? ROOT;
  const redirects = readRedirects(root);
  const problems = [
    ...checkRedirects(root, redirects, knownRoutes(root), readFileSync(join(root, "public/.htaccess"), "utf8")),
    ...checkExport(root, join(root, "out"), redirects),
  ];
  if (problems.length > 0) {
    console.error(`verify-redirects: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`PASS  ${redirects.length} retired route(s) 301 to live pages, not exported, linked from nowhere`);
  for (const r of redirects) console.log(`      ${r.from} -> ${r.to}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
