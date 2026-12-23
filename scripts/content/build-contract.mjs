#!/usr/bin/env node
/**
 * Build the content contract between the site and the PHP API.
 *
 * Reads contracts/content/registry.json and writes, deterministically:
 *
 *   contracts/content/schemas/<collection>.schema.json   JSON Schema per item
 *   contracts/content/rules.json                          forbidden claims per collection
 *   services/api/resources/contracts/content/...          the same three files, for the API
 *   services/api/database/content/<collection>.json       seed: today's lib/*.ts data
 *   lib/content/validators.generated.mjs                  precompiled checks for the browser
 *
 * Every input already exists elsewhere, so nothing here is hand-maintained:
 *  - schemas come from the TypeScript types in lib/*.ts (JSDoc tags carry the rules);
 *  - rules come from the FORBIDDEN / BANNED exports of the gate scripts;
 *  - seeds come from the lib/*.ts exports named in the registry.
 *
 * The API ships as its own cPanel upload, so it carries a copy of the
 * contract rather than reaching outside services/api at runtime.
 *
 *   node scripts/content/build-contract.mjs          write
 *   node scripts/content/build-contract.mjs --check  exit 1 if anything on disk is stale
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import Ajv from "ajv";
import standaloneCode from "ajv/dist/standalone/index.js";
import { createGenerator } from "ts-json-schema-generator";

export const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const CONTRACT = join(ROOT, "contracts/content");
const API_CONTRACT = join(ROOT, "services/api/resources/contracts/content");
const API_SEEDS = join(ROOT, "services/api/database/content");

/** Applies to every collection: the site-wide em dash ban (scripts/verify-no-emdash.mjs). */
const GLOBAL_RULES = [{ pattern: "\u2014", flags: "", why: "an em dash" }];

/** Which gate export holds the forbidden claims for which collection. */
const RULE_SOURCES = {
  practices: ["verify-practices.mjs", "FORBIDDEN"],
  lab: ["verify-lab.mjs", "FORBIDDEN"],
  security: ["verify-security.mjs", "FORBIDDEN"],
  kits: ["verify-kits.mjs", "BANNED"],
  home: ["verify-home.mjs", "FORBIDDEN"],
  portfolio: ["verify-portfolio.mjs", "FORBIDDEN"],
  "portfolio-page": ["verify-portfolio.mjs", "FORBIDDEN"],
  services: ["verify-pages.mjs", "FORBIDDEN"],
  pages: ["verify-pages.mjs", "FORBIDDEN"],
  site: ["verify-pages.mjs", "SITE_FORBIDDEN"],
  nfc: ["verify-programmes.mjs", "NFC_FORBIDDEN"],
  bootcamp: ["verify-programmes.mjs", "BOOTCAMP_FORBIDDEN"],
  schools: ["verify-programmes.mjs", "SCHOOLS_FORBIDDEN"],
  studio: ["verify-programmes.mjs", "STUDIO_FORBIDDEN"],
};

/**
 * {token} names a document's copy may use, filled by the site from its data
 * files. The API refuses any other name in braces.
 */
const TOKEN_SOURCES = {
  home: ["lib/home.ts", "HOME_TOKENS"],
  "portfolio-page": ["lib/portfolio.ts", "PORTFOLIO_TOKENS"],
  pages: ["lib/pages.ts", "PAGE_TOKENS"],
  bootcamp: ["lib/bootcamp-page.ts", "BOOTCAMP_TOKENS"],
  schools: ["lib/schools.ts", "SCHOOLS_TOKENS"],
  studio: ["lib/studio.ts", "STUDIO_TOKENS"],
};

export function readRegistry(root = ROOT) {
  return JSON.parse(readFileSync(join(root, "contracts/content/registry.json"), "utf8"));
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** One JSON Schema per collection item (or per document). */
export function buildSchemas(registry, root = ROOT) {
  const generator = createGenerator({
    path: join(root, "contracts/content/types.ts"),
    tsconfig: join(root, "tsconfig.json"),
    skipTypeCheck: true,
    additionalProperties: false,
    expose: "export",
    topRef: false,
    jsDoc: "extended",
    sortProps: true,
  });
  const out = {};
  for (const [name, entry] of Object.entries(registry.collections)) {
    const schema = generator.createSchema(entry.type);
    schema.$id = `https://okhubtech.com/contracts/content/${name}.schema.json`;
    schema.title = entry.label;
    out[name] = schema;
  }
  return out;
}

/** Forbidden patterns per collection, copied from the gates that own them. */
export async function buildRules(registry, root = ROOT) {
  const rules = { version: registry.version, global: GLOBAL_RULES, collections: {}, tokens: {} };
  for (const [name, [file, exportName]] of Object.entries(TOKEN_SOURCES)) {
    if (!registry.collections[name]) continue;
    const mod = await import(pathToFileURL(join(root, file)).href);
    if (!mod[exportName]) throw new Error(`${file} no longer exports ${exportName}`);
    rules.tokens[name] = Object.keys(mod[exportName]);
  }
  for (const name of Object.keys(registry.collections)) {
    const source = RULE_SOURCES[name];
    if (!source) {
      rules.collections[name] = [];
      continue;
    }
    const [file, exportName] = source;
    const mod = await import(pathToFileURL(join(root, "scripts", file)).href);
    const list = mod[exportName];
    if (!Array.isArray(list)) throw new Error(`${file} no longer exports ${exportName}`);
    rules.collections[name] = list.map(({ re, why }) => ({
      pattern: re.source,
      flags: re.flags.replace(/[gy]/g, ""),
      why,
    }));
  }
  return rules;
}

/** Today's lib/*.ts data, as the API seeds it. */
export async function buildSeeds(registry, root = ROOT) {
  const seeds = {};
  for (const [name, entry] of Object.entries(registry.collections)) {
    const mod = await import(pathToFileURL(join(root, entry.module)).href);
    const data = mod[entry.export];
    if (data === undefined) throw new Error(`${entry.module} does not export ${entry.export}`);
    // Round-trip strips readonly-ness, undefined fields and functions.
    seeds[name] = JSON.parse(JSON.stringify(data));
  }
  return seeds;
}

/**
 * The schemas compiled ahead of time into plain functions, so the browser can
 * check what the API sends without shipping a schema compiler.
 */
export function buildValidators(registry, schemas) {
  const ajv = new Ajv({ code: { source: true, esm: true }, strict: false, allErrors: false });
  const refs = {};
  for (const name of Object.keys(registry.collections)) {
    ajv.addSchema(schemas[name], name);
    refs[`validate_${name.replace(/-/g, "_")}`] = name;
  }
  const header = "/* eslint-disable */\n// @ts-nocheck\n// Generated by scripts/content/build-contract.mjs from contracts/content/schemas. Do not edit.\n";
  // Ajv emits one CommonJS require for string length; a browser ESM bundle
  // cannot load it, so it is replaced by the same count of code points.
  const code = standaloneCode(ajv, refs).replace(
    /require\("ajv\/dist\/runtime\/ucs2length"\)\.default/g,
    "((s) => [...s].length)",
  );
  if (/require\(/.test(code)) throw new Error("validators still require() a runtime module");
  return header + code;
}

/** Every file this script owns, as path -> contents. */
export async function buildAll(root = ROOT) {
  const registry = readRegistry(root);
  const schemas = buildSchemas(registry, root);
  const rules = await buildRules(registry, root);
  const seeds = await buildSeeds(registry, root);
  const files = new Map();
  for (const base of [CONTRACT, API_CONTRACT]) {
    const dir = base.replace(ROOT, root);
    files.set(join(dir, "rules.json"), json(rules));
    for (const [name, schema] of Object.entries(schemas)) {
      files.set(join(dir, "schemas", `${name}.schema.json`), json(schema));
    }
  }
  files.set(join(API_CONTRACT.replace(ROOT, root), "registry.json"), json(registry));
  for (const [name, data] of Object.entries(seeds)) {
    files.set(join(API_SEEDS.replace(ROOT, root), `${name}.json`), json(data));
  }
  files.set(join(root, "lib/content/validators.generated.mjs"), buildValidators(registry, schemas));
  return { registry, schemas, rules, seeds, files };
}

async function main() {
  const check = process.argv.includes("--check");
  const { files } = await buildAll();
  const stale = [];
  for (const [path, contents] of files) {
    const current = existsSync(path) ? readFileSync(path, "utf8") : null;
    if (current === contents) continue;
    if (check) {
      stale.push(path.replace(`${ROOT}/`, ""));
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, contents);
      console.log(`wrote ${path.replace(`${ROOT}/`, "")}`);
    }
  }
  if (check) {
    if (stale.length) {
      console.error("content contract is stale; run: node scripts/content/build-contract.mjs");
      for (const p of stale) console.error(`  ${p}`);
      process.exit(1);
    }
    console.log(`content contract: ${files.size} files up to date`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
