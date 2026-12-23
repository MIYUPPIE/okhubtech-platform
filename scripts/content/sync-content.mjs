#!/usr/bin/env node
/**
 * Pull the latest published content from the PHP API before `next build`.
 *
 * For each collection in contracts/content/registry.json:
 *   1. GET {CONTENT_API_URL}/api/v1/content/{name}
 *   2. check every item against the JSON Schema (the same one the API enforces)
 *   3. run the site's own gate for it (scripts/verify-*.mjs), the rules that
 *      guard lib/*.ts: no unsourced figures, no prices on the CCTV page, links
 *      that resolve, reels that exist, photos on disk
 *   4. keep it only if both pass
 *
 * Writes .content/snapshot.json with what passed; lib/content/index.ts reads
 * it and falls back to lib/*.ts for everything else. Each decision is logged,
 * so the build output says where every page's content came from.
 *
 * Never fails the build on its own: no API means the site ships from lib/.
 * Set CONTENT_REQUIRE_API=1 to make a missing or refused collection an error
 * (for the production build, once the API is live).
 *
 * The API base comes from CONTENT_API_URL, else NEXT_PUBLIC_PHP_API_URL.
 * CONTENT_SOURCE=local skips the API entirely.
 */

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { validators } from "./validators.mjs";

export const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
export const SNAPSHOT = join(ROOT, ".content/snapshot.json");

const gate = (file) => import(pathToFileURL(join(ROOT, "scripts", file)).href);

/**
 * The site's own gate for a collection, applied to API data.
 * @returns {Promise<string[]>} problems
 */
export async function gateProblems(name, data, root = ROOT, context = {}) {
  switch (name) {
    case "products": {
      const { checkCatalogue, checkReels } = await gate("verify-products.mjs");
      return [...checkCatalogue(data), ...checkReels(root, data)].map((p) => `${p.slug}: ${p.problem}`);
    }
    case "kits": {
      const { checkKits, checkClaims } = await gate("verify-kits.mjs");
      return [...checkKits(data, root), ...checkClaims(data)];
    }
    case "lab": {
      const { checkLab, knownRoutes } = await gate("verify-lab.mjs");
      const { LAB_KINDS } = await import(pathToFileURL(join(root, "lib/lab.ts")).href);
      const routes = knownRoutes(root);
      for (const slug of context.productSlugs ?? []) routes.add(`/products/${slug}`);
      return checkLab(data, LAB_KINDS, routes, root);
    }
    case "practices": {
      const { checkPractices, productSlugs, portfolioTitle } = await gate("verify-practices.mjs");
      return checkPractices(data, {
        products: new Set(context.productSlugs ?? productSlugs(root)),
        titleOf: (slug) => portfolioTitle(root, slug),
        fileExists: (p) => existsSync(join(root, "public", p)),
      });
    }
    case "security": {
      const { checkSecurity } = await gate("verify-security.mjs");
      const { knownRoutes } = await gate("verify-lab.mjs");
      const { SERVICE_TITLE } = await import(pathToFileURL(join(root, "lib/security.ts")).href);
      const routes = knownRoutes(root);
      for (const slug of context.productSlugs ?? []) routes.add(`/products/${slug}`);
      return checkSecurity({ ...data, SERVICE_TITLE }, routes);
    }
    case "home": {
      const { checkHomeDocument } = await gate("verify-home.mjs");
      const { knownRoutes } = await gate("verify-lab.mjs");
      const { HOME_TOKENS } = await import(pathToFileURL(join(root, "lib/home.ts")).href);
      const routes = knownRoutes(root);
      for (const slug of context.productSlugs ?? []) routes.add(`/products/${slug}`);
      return checkHomeDocument(data, routes, Object.keys(HOME_TOKENS));
    }
    case "portfolio": {
      const { checkPortfolio, repoEnv } = await gate("verify-portfolio.mjs");
      return checkPortfolio(data, repoEnv(root));
    }
    case "portfolio-page": {
      const { checkPortfolioPage } = await gate("verify-portfolio.mjs");
      const { knownRoutes } = await gate("verify-lab.mjs");
      const { PORTFOLIO_TOKENS } = await import(pathToFileURL(join(root, "lib/portfolio.ts")).href);
      const routes = knownRoutes(root);
      for (const slug of context.productSlugs ?? []) routes.add(`/products/${slug}`);
      return checkPortfolioPage(data, routes, Object.keys(PORTFOLIO_TOKENS));
    }
    case "services": {
      const { checkServicePages, contextFor } = await gate("verify-pages.mjs");
      return checkServicePages(data, await contextFor(root));
    }
    case "pages": {
      const { checkCompanyPages, contextFor } = await gate("verify-pages.mjs");
      const ctx = await contextFor(root);
      for (const slug of context.productSlugs ?? []) ctx.routes.add(`/products/${slug}`);
      return checkCompanyPages(data, ctx);
    }
    case "site": {
      const { checkSiteContact } = await gate("verify-pages.mjs");
      return checkSiteContact(data);
    }
    case "nfc": {
      const { checkNfcDocument } = await gate("verify-programmes.mjs");
      const { knownRoutes } = await gate("verify-lab.mjs");
      const nfc = await import(pathToFileURL(join(root, "lib/nfc.ts")).href);
      return checkNfcDocument(data, nfc, knownRoutes(root));
    }
    case "bootcamp": {
      const { checkBootcampDocument } = await gate("verify-programmes.mjs");
      const { knownRoutes } = await gate("verify-lab.mjs");
      const bootcamp = await import(pathToFileURL(join(root, "lib/bootcamp-page.ts")).href);
      return checkBootcampDocument(data, knownRoutes(root), Object.keys(bootcamp.BOOTCAMP_TOKENS), bootcamp);
    }
    case "schools": {
      const { checkSchoolsDocument } = await gate("verify-programmes.mjs");
      const { knownRoutes } = await gate("verify-lab.mjs");
      const { SCHOOLS_TOKENS, SCHOOLS_SECTIONS } = await import(pathToFileURL(join(root, "lib/schools.ts")).href);
      const { KITS } = await import(pathToFileURL(join(root, "lib/kits.ts")).href);
      const kits = new Set(context.kitSlugs ?? KITS.map((k) => k.slug));
      return checkSchoolsDocument(data, knownRoutes(root), Object.keys(SCHOOLS_TOKENS), kits, SCHOOLS_SECTIONS);
    }
    case "studio": {
      const { checkStudioDocument } = await gate("verify-programmes.mjs");
      const { knownRoutes } = await gate("verify-lab.mjs");
      const { STUDIO_TOKENS } = await import(pathToFileURL(join(root, "lib/studio.ts")).href);
      const routes = knownRoutes(root);
      for (const slug of context.productSlugs ?? []) routes.add(`/products/${slug}`);
      return checkStudioDocument(data, routes, Object.keys(STUDIO_TOKENS));
    }
    default:
      return [];
  }
}

/** Schema problems for an API payload, or the data it carries. */
export function readPayload(name, kind, payload) {
  const validate = validators[name];
  if (!payload || payload.collection !== name || typeof payload.version !== "string") {
    return { problems: ["response is not this collection"] };
  }
  if (kind === "document") {
    if (!payload.document) return { problems: ["no published document"] };
    return validate(payload.document)
      ? { data: payload.document, version: payload.version, problems: [] }
      : { problems: validate.errors.map((e) => `${e.instancePath || "(document)"} ${e.message}`) };
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0) return { problems: ["no published items"] };
  const problems = [];
  payload.items.forEach((item, i) => {
    if (!validate(item)) problems.push(...validate.errors.map((e) => `items[${i}]${e.instancePath} ${e.message}`));
  });
  return problems.length ? { problems } : { data: payload.items, version: payload.version, problems: [] };
}

async function fetchJson(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * @param {{ api: string|null, fetcher?: (url: string) => Promise<unknown>, root?: string, log?: (s: string) => void }} opts
 * @returns {Promise<{ snapshot: object, refused: string[] }>}
 */
export async function sync({ api, fetcher, root = ROOT, log = console.log }) {
  const registry = JSON.parse(readFileSync(join(root, "contracts/content/registry.json"), "utf8"));
  const snapshot = { generatedAt: new Date().toISOString(), api, collections: {} };
  const refused = [];
  if (!api) {
    log("content: no API configured; every page uses lib/");
    return { snapshot, refused: Object.keys(registry.collections) };
  }
  const get = fetcher ?? ((url) => fetchJson(url, 10000));

  // Products first: practices, lab and the CCTV page link to them.
  const names = Object.keys(registry.collections).sort((a, b) => (a === "products" ? -1 : b === "products" ? 1 : 0));
  const context = {};
  for (const name of names) {
    let payload;
    try {
      payload = await get(`${api}/api/v1/content/${name}`);
    } catch (err) {
      log(`content: ${name.padEnd(18)} lib/ (API unreachable: ${err.message})`);
      refused.push(name);
      continue;
    }
    const read = readPayload(name, registry.collections[name].kind, payload);
    const problems = read.problems.length ? read.problems : await gateProblems(name, read.data, root, context);
    if (problems.length) {
      log(`content: ${name.padEnd(18)} lib/ (API copy refused)`);
      for (const p of problems.slice(0, 10)) log(`           - ${p}`);
      refused.push(name);
      continue;
    }
    snapshot.collections[name] = { version: read.version, data: read.data };
    if (name === "products") context.productSlugs = read.data.map((p) => p.slug);
    if (name === "kits") context.kitSlugs = read.data.map((k) => k.slug);
    log(`content: ${name.padEnd(18)} API v${read.version}${registry.collections[name].kind === "collection" ? ` (${read.data.length} items)` : ""}`);
  }
  return { snapshot, refused };
}

async function main() {
  const api =
    process.env.CONTENT_SOURCE === "local"
      ? null
      : (process.env.CONTENT_API_URL ?? process.env.NEXT_PUBLIC_PHP_API_URL ?? "").replace(/\/$/, "") || null;
  const { snapshot, refused } = await sync({ api });
  if (Object.keys(snapshot.collections).length === 0) {
    rmSync(SNAPSHOT, { force: true });
  } else {
    mkdirSync(dirname(SNAPSHOT), { recursive: true });
    writeFileSync(SNAPSHOT, `${JSON.stringify(snapshot, null, 2)}\n`);
  }
  if (process.env.CONTENT_REQUIRE_API === "1" && refused.length) {
    console.error(`content: CONTENT_REQUIRE_API=1 and ${refused.join(", ")} did not come from the API`);
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
