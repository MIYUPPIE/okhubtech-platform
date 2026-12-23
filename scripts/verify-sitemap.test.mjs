#!/usr/bin/env node
/**
 * Gate tests for lib/sitemap.ts: every public route maps to source files that
 * exist, so app/sitemap.ts always has something real to date with git, and
 * latest() picks the newest valid date.
 *
 * Deterministic, offline. Node 22.6+ (type stripping).
 *   node scripts/verify-sitemap.test.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { sourcesFor, latest } = await import(pathToFileURL(join(ROOT, "lib/sitemap.ts")).href);

/** Public routes, read the same way verify-seo.mjs reads them. */
function publicRoutes() {
  const site = readFileSync(join(ROOT, "lib/site.ts"), "utf8");
  const list = (name) =>
    [...(site.match(new RegExp(`${name}[^=]*=\\s*\\[([^\\]]*)\\]`, "s"))?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const products = [...readFileSync(join(ROOT, "lib/products.ts"), "utf8").matchAll(/\n    slug: "([^"]+)"/g)].map((m) => m[1]);
  return [
    "",
    ...list("TOP_LEVEL_PAGES").map((p) => `/${p}`),
    ...list("STANDALONE_PAGES").map((p) => `/${p}`),
    ...products.map((p) => `/products/${p}`),
    ...list("SERVICE_SLUGS").map((p) => `/services/${p}`),
    ...list("PORTFOLIO_SLUGS").map((p) => `/portfolio/${p}`),
    ...list("EXPERTISE_SLUGS").map((p) => `/expertise/${p}`),
  ];
}

const failed = [];
let passed = 0;
const check = (name, problems) => (problems.length === 0 ? passed++ : failed.push({ name, problems }));

const routes = publicRoutes();
check("route list parsed", routes.length > 40 ? [] : [`only ${routes.length} routes parsed`]);
check(
  "every public route has source files that exist",
  routes.flatMap((r) => {
    const files = sourcesFor(r);
    if (files.length === 0) return [`${r || "/"}: no source files`];
    return files.filter((f) => !existsSync(join(ROOT, f))).map((f) => `${r || "/"}: ${f} does not exist`);
  }),
);
check("home is dated by its data too", sourcesFor("").includes("lib/home.ts") ? [] : ["home misses lib/home.ts"]);
check(
  "products share the product template and data",
  JSON.stringify(sourcesFor("/products/oics")) === JSON.stringify(["app/products/[slug]/page.tsx", "lib/products.ts"])
    ? []
    : [`got ${JSON.stringify(sourcesFor("/products/oics"))}`],
);
check(
  "case studies share the portfolio template and data",
  JSON.stringify(sourcesFor("/portfolio/hydroponics")) ===
    JSON.stringify(["app/portfolio/[slug]/page.tsx", "lib/portfolio.ts", "components/portfolio/CaseStudy.tsx"])
    ? []
    : [`got ${JSON.stringify(sourcesFor("/portfolio/hydroponics"))}`],
);
check("template pages use the template", sourcesFor("/about")[0] === "app/[page]/page.tsx" ? [] : ["about not on template"]);
check("CCTV page dated by its data", sourcesFor("/services/cctv-surveillance").includes("lib/security.ts") ? [] : ["missing"]);
check("no duplicates", routes.every((r) => new Set(sourcesFor(r)).size === sourcesFor(r).length) ? [] : ["duplicate source"]);

check("latest picks newest", latest(["2026-01-01T00:00:00Z", "2026-12-01T00:00:00Z"]) === "2026-12-01T00:00:00Z" ? [] : ["wrong"]);
check("latest skips junk", latest([undefined, "not a date", "2026-02-02T00:00:00+01:00"]) === "2026-02-02T00:00:00+01:00" ? [] : ["wrong"]);
check("latest of nothing is undefined", latest([]) === undefined && latest([undefined]) === undefined ? [] : ["wrong"]);

if (failed.length === 0) {
  console.log(`PASS  ${passed}/${passed} sitemap tests (${routes.length} routes mapped to source files)`);
  process.exit(0);
}
console.error(`FAIL  ${failed.length} sitemap test(s)`);
for (const { name, problems } of failed) {
  console.error(`  ${name}`);
  for (const p of problems.slice(0, 10)) console.error(`      ${p}`);
}
process.exit(1);
