#!/usr/bin/env node
/**
 * Gate tests for scripts/verify-redirects.mjs. Every case runs on a copy of
 * the files the checker reads, with one thing broken.
 *
 * Deterministic, offline.  node scripts/verify-redirects.test.mjs
 */

import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";

import { knownRoutes } from "./verify-lab.mjs";
import { checkExport, checkRedirects, readRedirects, readRules } from "./verify-redirects.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const COPY = ["lib/site.ts", "lib/products.ts", "public/.htaccess", "components/Header.tsx", "components/Footer.tsx", "components/office3d/stations.ts", "lib/home.ts", "app/services/page.tsx"];

/** Runs fn in a fixture tree after applying edits: [path, from, to] or [path, null, wholeFile]. */
function inTree(edits, fn) {
  const dir = mkdtempSync(join(tmpdir(), "verify-redirects-"));
  try {
    for (const p of COPY) cpSync(join(ROOT, p), join(dir, p), { recursive: true });
    for (const [p, from, to] of edits) {
      const path = join(dir, p);
      mkdirSync(dirname(path), { recursive: true });
      if (from === null) { writeFileSync(path, to); continue; }
      const src = readFileSync(path, "utf8");
      if (!src.includes(from)) return [`fixture edit did not apply in ${p}: ${from}`];
      writeFileSync(path, src.replace(from, to));
    }
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const check = (dir) => checkRedirects(dir, readRedirects(dir), knownRoutes(dir), readFileSync(join(dir, "public/.htaccess"), "utf8"));
const RULE = "  RewriteRule ^ai/?$ /services/ai-machine-learning/ [R=301,L]\n";

const cases = [
  ["baseline passes", () => inTree([], check), 0],
  ["REDIRECTS parsed", () => (readRedirects(ROOT).length === 9 ? [] : [`parsed ${readRedirects(ROOT).length} redirects, expected 9`]), 0],
  ["rules parsed", () => (readRules(readFileSync(join(ROOT, "public/.htaccess"), "utf8"))?.length === readRedirects(ROOT).length ? [] : ["rule count differs from REDIRECTS"]), 0],

  ["rule missing", () => inTree([["public/.htaccess", RULE, ""]], check), /no 301 from \/ai to/],
  ["rule to the wrong place", () => inTree([["public/.htaccess", RULE, RULE.replace("/services/ai-machine-learning/", "/services/")]], check), /no 301 from \/ai/],
  ["rule without an entry", () => inTree([["public/.htaccess", RULE, RULE + "  RewriteRule ^old/?$ /about/ [R=301,L]\n"]], check), /redirects \/old, which REDIRECTS does not list/],
  ["marker block removed", () => inTree([["public/.htaccess", "# Retired routes.", "# Something else."]], check), /no "# Retired routes." block/],
  ["target is not a page", () => inTree([["lib/site.ts", '{ from: "/ai", to: "/services/ai-machine-learning" }', '{ from: "/ai", to: "/services/no-such" }']], check), /not a page/],
  ["redirect chain", () => inTree([["lib/site.ts", '{ from: "/ai", to: "/services/ai-machine-learning" }', '{ from: "/ai", to: "/expertise/ai-ml" }']], check), /itself redirected/],
  ["duplicate entry", () => inTree([["lib/site.ts", '  { from: "/ai", to: "/services/ai-machine-learning" },\n', '  { from: "/ai", to: "/services/ai-machine-learning" },\n  { from: "/ai", to: "/services/ai-machine-learning" },\n']], check), /listed twice/],
  ["old route back in the route list", () => inTree([["lib/site.ts", '  "contact",\n', '  "contact",\n  "ai",\n']], check), /still in the route lists/],
  ["old page file back", () => inTree([["app/expertise/ai-ml/page.tsx", null, "export default function P() { return null; }\n"]], check), /app\/expertise\/ai-ml\/page.tsx exists/],
  ["header links the old route", () => inTree([["components/Header.tsx", '"/services/ai-machine-learning"', '"/expertise/ai-ml"']], check), /Header.tsx links to \/expertise\/ai-ml/],
  ["footer links the old route", () => inTree([["components/Footer.tsx", 'href: "/services/ai-machine-learning"', 'href: "/ai"']], check), /Footer.tsx links to \/ai/],
  ["JSX attribute link with slash", () => inTree([["app/fixture/page.tsx", null, '<a href="/ai/">AI</a>']], check), /page.tsx links to \/ai/],
  ["a longer path is not a match", () => inTree([["app/fixture/page.tsx", null, '<a href="/aid/">x</a><a href="/database/">y</a>']], check), 0],
  ["an anchor on an old route is caught", () => inTree([["app/fixture/page.tsx", null, '<a href="/data#stack">x</a>']], check), /links to \/data/],
  ["the 3D station links the old data route", () => inTree([["components/office3d/stations.ts", 'href: "/services/data-analytics-science"', 'href: "/data"']], check), /stations.ts links to \/data/],
  ["home chip links the retired vision page", () => inTree([["lib/home.ts", '"/services/ai-machine-learning#vision"', '"/services/computer-vision-nlp"']], check), /home.ts links to \/services\/computer-vision-nlp/],
  ["services grid links the retired vision page", () => inTree([["app/services/page.tsx", 'href: "/services/drone-technology"', 'href: "/services/computer-vision-nlp"']], check), /page.tsx links to \/services\/computer-vision-nlp/],
  ["retired vision page file back", () => inTree([["app/services/computer-vision-nlp/page.tsx", null, "export default function P() { return null; }\n"]], check), /computer-vision-nlp\/page.tsx exists/],
  ["vision rule dropped", () => inTree([["public/.htaccess", "  RewriteRule ^services/computer-vision-nlp/?$ /services/ai-machine-learning/ [R=301,L]\n", ""]], check), /no 301 from \/services\/computer-vision-nlp/],
  ["an old /web rule dropped", () => inTree([["public/.htaccess", "  RewriteRule ^web/?$ /services/web-design-development/ [R=301,L]\n", ""]], check), /no 301 from \/web/],

  ["exported old page", () => inTree([["out/ai/index.html", null, "<html></html>"], ["out/.htaccess", null, readFileSync(join(ROOT, "public/.htaccess"), "utf8")]], (d) => checkExport(d, join(d, "out"), readRedirects(d))), /was exported/],
  ["old route in sitemap", () => inTree([["out/sitemap.xml", null, "<loc>https://okhubtech.com/ai/</loc>"]], (d) => checkExport(d, join(d, "out"), readRedirects(d))), /sitemap.xml still lists \/ai\//],
  ["stale shipped .htaccess", () => inTree([["out/.htaccess", null, "RewriteEngine On\n"]], (d) => checkExport(d, join(d, "out"), readRedirects(d))), /differs from public/],
  ["clean export passes", () => inTree([["out/sitemap.xml", null, "<loc>https://okhubtech.com/services/ai-machine-learning/</loc>"], ["out/.htaccess", null, readFileSync(join(ROOT, "public/.htaccess"), "utf8")]], (d) => checkExport(d, join(d, "out"), readRedirects(d))), 0],
];

const failed = [];
let passed = 0;
for (const [name, fn, expect] of cases) {
  let problems;
  try { problems = fn(); } catch (e) { problems = [`threw: ${e.message}`]; }
  const ok = expect === 0 ? problems.length === 0 : problems.some((p) => expect.test(p));
  if (ok) passed++; else failed.push({ name, problems, expect });
}
if (failed.length === 0) {
  console.log(`PASS  ${passed}/${cases.length} redirect tests`);
  process.exit(0);
}
console.error(`FAIL  ${failed.length}/${cases.length} redirect tests`);
for (const { name, problems, expect } of failed) {
  console.error(`  ${name}  (expected ${expect === 0 ? "no problems" : expect})`);
  for (const p of problems) console.error(`      ${p}`);
}
process.exit(1);
