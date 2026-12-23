#!/usr/bin/env node
/**
 * Gate: the Engineering Family Challenge pages tell the truth and every
 * button reaches a real endpoint.
 *
 *  1. RULES DRIFT. The public page renders rules from lib/efc.ts so search
 *     engines see them; the PHP API enforces rules from
 *     services/api/config/efc.php. If the two disagree, the page promises one
 *     competition and the server runs another. Every stated fact is compared:
 *     cadres, programme -> cadre and institution types, rubric weights,
 *     milestones, awards, thresholds, charter, categories.
 *
 *  2. API CONTRACT. Every call() in lib/efc-api.ts must match a route in
 *     services/api/routes/api.php (method and path), and every EFC route must
 *     be reachable from some screen, so no organiser or judge action exists
 *     only on the server.
 *
 *  3. WIRING. The pages exist, the app screens are noindex and listed in
 *     NOINDEX_ROUTES, /efc is a standalone public route with its own share
 *     card, is linked from the footer, and the organiser token is never
 *     written to persistent storage.
 *
 * Deterministic, offline, no PHP needed.  node scripts/verify-efc.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

// ---------------------------------------------------------------------------
// A tiny parser for the PHP array literal in config/efc.php: strings, numbers,
// true/false/null, nested [ ... ] with or without keys, and env() calls.
// ---------------------------------------------------------------------------

export function parsePhpConfig(source) {
  const src = source
    .replace(/^<\?php/, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  let i = src.indexOf("return");
  if (i < 0) throw new Error("no return statement");
  i += "return".length;

  const ws = () => {
    while (i < src.length && /\s/.test(src[i])) i++;
  };
  const expect = (s) => {
    ws();
    if (!src.startsWith(s, i)) throw new Error(`expected "${s}" at ${i}: ${src.slice(i, i + 30)}`);
    i += s.length;
  };

  function value() {
    ws();
    const c = src[i];
    if (c === "'" || c === '"') {
      const q = c;
      let out = "";
      i++;
      while (src[i] !== q) {
        if (src[i] === "\\" && (src[i + 1] === q || src[i + 1] === "\\")) {
          out += src[i + 1];
          i += 2;
        } else {
          out += src[i++];
        }
        if (i >= src.length) throw new Error("unterminated string");
      }
      i++;
      return out;
    }
    if (c === "[") {
      i++;
      const list = [];
      const map = {};
      let keyed = false;
      for (;;) {
        ws();
        if (src[i] === "]") {
          i++;
          return keyed ? map : list;
        }
        const first = value();
        ws();
        if (src.startsWith("=>", i)) {
          i += 2;
          keyed = true;
          map[first] = value();
        } else {
          list.push(first);
        }
        ws();
        if (src[i] === ",") i++;
      }
    }
    const num = /^-?\d+(\.\d+)?/.exec(src.slice(i));
    if (num) {
      i += num[0].length;
      return Number(num[0]);
    }
    const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
    if (word) {
      i += word[0].length;
      if (word[0] === "true") return true;
      if (word[0] === "false") return false;
      if (word[0] === "null") return null;
      // A function call such as env('X'): the value is unknown at build time.
      ws();
      if (src[i] === "(") {
        let depth = 0;
        do {
          if (src[i] === "(") depth++;
          if (src[i] === ")") depth--;
          i++;
        } while (depth > 0 && i < src.length);
        return null;
      }
      throw new Error(`unexpected identifier ${word[0]}`);
    }
    throw new Error(`unexpected "${c}" at ${i}`);
  }

  const result = value();
  expect(";");
  return result;
}

// ---------------------------------------------------------------------------
// 1. Rules drift
// ---------------------------------------------------------------------------

export function checkRules(php, ts) {
  const problems = [];
  const same = (what, a, b) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      problems.push(`rules drift: ${what}\n      page (lib/efc.ts): ${JSON.stringify(b)}\n      API (config/efc.php): ${JSON.stringify(a)}`);
    }
  };

  same("cadre keys", Object.keys(php.cadres), ts.CADRE_KEYS);
  for (const c of ts.CADRES) {
    const p = php.cadres[c.key];
    if (!p) continue;
    same(`${c.key} label`, p.label, c.label);
    same(`${c.key} responsibility`, p.responsibility, c.responsibility);
    same(`${c.key} owns`, p.owns, c.owns);
  }

  same("programme keys", Object.keys(php.programmes), ts.PROGRAMMES.map((p) => p.key));
  for (const p of ts.PROGRAMMES) {
    const a = php.programmes[p.key];
    if (!a) continue;
    same(`programme ${p.key}`, { label: a.label, cadre: a.cadre, types: a.institution_types }, { label: p.label, cadre: p.cadre, types: [...p.institutionTypes] });
  }

  same("institution types", php.institution_types, ts.INSTITUTION_TYPES);
  same("study statuses", php.study_statuses, ts.STUDY_STATUSES);
  same("contribution categories", php.contribution_categories, ts.CONTRIBUTION_CATEGORIES);

  same(
    "rubric",
    Object.entries(php.rubric).map(([key, c]) => ({ key, label: c.label, weight: c.weight, guide: c.guide })),
    ts.RUBRIC.map((c) => ({ key: c.key, label: c.label, weight: c.weight, guide: c.guide })),
  );
  const total = ts.RUBRIC.reduce((s, c) => s + c.weight, 0);
  if (total !== 100) problems.push(`rubric weights on the page add up to ${total}, not 100`);

  same(
    "milestones",
    php.milestones.map((m) => ({ key: m.key, title: m.title, week: m.due_week })),
    ts.MILESTONES.map((m) => ({ key: m.key, title: m.title, week: m.week })),
  );
  same("defaults", php.defaults, { ...ts.DEFAULT_RULES });
  same("awards", php.awards, ts.AWARDS);
  same("charter", php.charter, [...ts.CHARTER]);

  // Numbers the page states in prose must match the thresholds.
  const gates = ts.PRIZE_GATES.join(" ");
  if (!gates.includes(`at least ${php.defaults.min_verified_contributions} contributions`)) {
    problems.push(`PRIZE_GATES does not state the ${php.defaults.min_verified_contributions}-contribution rule`);
  }
  if (!gates.includes(`(${php.defaults.viva_pass_mark} out of 10`)) {
    problems.push(`PRIZE_GATES does not state the viva pass mark of ${php.defaults.viva_pass_mark}`);
  }
  return problems;
}

// ---------------------------------------------------------------------------
// 2. API contract
// ---------------------------------------------------------------------------

const norm = (path) =>
  path
    .split("?")[0]
    .replace(/\$\{[^}]+\}/g, "{}")
    .replace(/\{[a-z_]+\}/g, "{}")
    .replace(/\/+$/, "") || "/";

/** Routes under the efc prefix, as "METHOD /path" relative to /api/v1/efc. */
export function efcRoutes(routesPhp) {
  const routes = new Set();
  const stack = [];
  let depth = 0;
  let inEfc = false;
  let efcDepth = -1;
  for (const line of routesPhp.split("\n")) {
    const opens = (line.match(/group\(function/g) ?? []).length;
    const prefix = /prefix\('([^']+)'\)/.exec(line)?.[1];
    if (opens) {
      depth += opens;
      stack.push({ depth, prefix: prefix ?? "" });
      if (prefix === "efc") {
        inEfc = true;
        efcDepth = depth;
      }
    }
    const route = /Route::(get|post|put|patch|delete)\('([^']+)'/.exec(line);
    if (route && inEfc) {
      const inner = stack.filter((s) => s.depth > efcDepth).map((s) => s.prefix).filter(Boolean);
      const path = ["", ...inner, route[2].replace(/^\//, "")].join("/");
      routes.add(`${route[1].toUpperCase()} ${norm(path)}`);
    }
    const closes = (line.match(/^\s*\}\);/g) ?? []).length;
    for (let k = 0; k < closes; k++) {
      const top = stack.pop();
      if (top && top.depth === efcDepth) inEfc = false;
      depth--;
    }
  }
  return routes;
}

/** Calls in lib/efc-api.ts, as "METHOD /path". */
export function clientCalls(apiTs) {
  const calls = new Set();
  const re = /call<[^(]*?>\(\s*"(GET|POST|PUT|PATCH|DELETE)",\s*([`"])(.*?)\2/g;
  for (const m of apiTs.matchAll(re)) calls.add(`${m[1]} ${norm(m[3])}`);
  return calls;
}

export function checkContract(routes, calls) {
  const problems = [];
  if (routes.size === 0) return ["no EFC routes parsed from routes/api.php"];
  for (const c of calls) if (!routes.has(c)) problems.push(`lib/efc-api.ts calls ${c}, which the API does not serve`);
  for (const r of routes) if (!calls.has(r)) problems.push(`API route ${r} has no client call: no screen can reach it`);
  return problems;
}

// ---------------------------------------------------------------------------
// 3. Wiring
// ---------------------------------------------------------------------------

export const APP_SCREENS = ["dashboard", "judge", "organiser", "verify"];

export function checkWiring(root) {
  const problems = [];
  const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : null);

  for (const page of ["", "register", ...APP_SCREENS]) {
    const file = `app/efc/${page ? `${page}/` : ""}page.tsx`;
    const src = read(file);
    if (src === null) {
      problems.push(`missing page ${file}`);
      continue;
    }
    const noindex = /noindex:\s*true/.test(src);
    if (APP_SCREENS.includes(page) && !noindex) problems.push(`${file} is an app screen but is not noindex`);
    if (!APP_SCREENS.includes(page) && noindex) problems.push(`${file} is public but marked noindex`);
  }

  const site = read("lib/site.ts") ?? "";
  const standalone = site.match(/STANDALONE_PAGES[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? "";
  if (!/"efc"/.test(standalone)) problems.push('lib/site.ts STANDALONE_PAGES does not list "efc"');
  const noindexList = site.match(/NOINDEX_ROUTES[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? "";
  for (const s of APP_SCREENS) if (!noindexList.includes(`"/efc/${s}"`)) problems.push(`NOINDEX_ROUTES does not list /efc/${s}`);

  if (!existsSync(join(root, "public/media/og/efc.png"))) problems.push("share card public/media/og/efc.png is missing (npm run media)");
  if (!/href:\s*"\/efc"/.test(read("components/Footer.tsx") ?? "")) problems.push("the footer does not link to /efc");

  const api = read("lib/efc-api.ts") ?? "";
  if (!/role === "organiser" \? window\.sessionStorage/.test(api)) problems.push("the organiser token must live in sessionStorage only");
  return problems;
}

// ---------------------------------------------------------------------------

export async function loadEfc(root) {
  return import(pathToFileURL(join(root, "lib/efc.ts")).href);
}

export async function run(root = ROOT) {
  const php = parsePhpConfig(readFileSync(join(root, "services/api/config/efc.php"), "utf8"));
  const ts = await loadEfc(root);
  const routes = efcRoutes(readFileSync(join(root, "services/api/routes/api.php"), "utf8"));
  const calls = clientCalls(readFileSync(join(root, "lib/efc-api.ts"), "utf8"));
  return {
    problems: [...checkRules(php, ts), ...checkContract(routes, calls), ...checkWiring(root)],
    routes: routes.size,
    calls: calls.size,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { problems, routes, calls } = await run();
  if (problems.length > 0) {
    console.error(`verify-efc: ${problems.length} problem(s)`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`verify-efc: rules match the API, ${calls} client calls cover all ${routes} EFC routes, pages wired`);
}
