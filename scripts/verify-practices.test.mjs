#!/usr/bin/env node
/**
 * Gate tests for scripts/verify-practices.mjs. Starts from the real
 * lib/practices.ts and breaks one thing per case.
 *
 * Deterministic, offline. Node 22.6+.  node scripts/verify-practices.test.mjs
 */

import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

import { checkPractices, checkWiring, loadPractices, portfolioTitle, productSlugs } from "./verify-practices.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { PRACTICES } = await loadPractices(ROOT);
const env = {
  products: productSlugs(ROOT),
  titleOf: (s) => portfolioTitle(ROOT, s),
  fileExists: (p) => existsSync(join(ROOT, "public", p)),
};
const base = () => structuredClone(PRACTICES);
const run = (ps) => checkPractices(ps, env);
const withPractice = (id, patch) => base().map((p) => (p.id === id ? { ...p, ...patch } : p));
const withGroup = (id, slug, patch) =>
  base().map((p) => (p.id === id ? { ...p, groups: p.groups.map((g) => (g.slug === slug ? { ...g, ...patch } : g)) } : p));
const firstGroup = (id) => PRACTICES.find((p) => p.id === id).groups[0];

/** Wiring cases on a copy of the files checkWiring reads. */
function wiring(edit) {
  const dir = mkdtempSync(join(tmpdir(), "verify-practices-"));
  try {
    const files = ["lib/site.ts", ...PRACTICES.map((p) => `app${p.path}/page.tsx`), ...PRACTICES.map((p) => `public/media/og/${p.ogSlug}.png`)];
    for (const f of files) cpSync(join(ROOT, f), join(dir, f), { recursive: true });
    if (edit) {
      const [f, from, to] = edit;
      if (to === null) rmSync(join(dir, f));
      else {
        const src = readFileSync(join(dir, f), "utf8");
        if (!src.includes(from)) return [`fixture edit did not apply: ${from}`];
        writeFileSync(join(dir, f), src.replace(from, to));
      }
    }
    return checkWiring(dir, PRACTICES);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const cases = [
  ["baseline passes", () => run(base()), 0],
  ["baseline wiring passes", () => wiring(null), 0],

  ["a practice dropped", () => run(base().filter((p) => p.id !== "web")), /missing the "web" practice/],
  ["duplicate practice", () => run([...base(), base()[0]]), /duplicate practice id/],
  ["not a services path", () => run(withPractice("data", { path: "/data" })), /not a \/services\/ page/],
  ["long description", () => run(withPractice("web", { description: "x".repeat(170) })), /170 characters/],
  ["short description", () => run(withPractice("robotics", { description: "Robots." })), /7 characters/],
  ["missing headline", () => run(withPractice("ai", { headline: "" })), /missing headline/],
  ["too few steps", () => run(withPractice("web", { steps: [] })), /fewer than 3 steps/],
  ["no where-next links", () => run(withPractice("data", { learn: [] })), /no where-next links/],

  ["product slug gone", () => run(withGroup("web", firstGroup("web").slug, { work: [{ kind: "product", slug: "no-such" }] })), /"no-such" is not in lib\/products.ts/],
  ["portfolio page gone", () => run(withGroup("robotics", "robots", { work: [{ kind: "portfolio", slug: "no-such", title: "X" }] })), /"no-such" has no page/],
  ["portfolio title drifted", () => run(withGroup("data", "shipped", { work: [{ kind: "portfolio", slug: "ai-agriculture", title: "AI-Powered Agriculture" }] })), /is titled "AI-Powered Agriculture Platform"/],
  ["portfolio image missing", () => run(withGroup("data", "shipped", { work: [{ kind: "portfolio", slug: "speech-emotion", title: "Speech Emotion Recognition", image: "/media/portfolio/nope.webp" }] })), /not in public/],
  ["the same work twice in a group", () => run(withGroup("ai", "offline", { work: [{ kind: "product", slug: "vasidas" }, { kind: "product", slug: "vasidas" }] })), /listed twice/],
  ["empty group", () => run(withGroup("robotics", "learning", { work: [] })), /shows no work/],
  ["unknown work kind", () => run(withGroup("web", "realtime", { work: [{ kind: "blog", slug: "x" }] })), /unknown work kind/],
  ["bad group slug", () => run(withGroup("web", "realtime", { slug: "Real Time" })), /slug is not/],

  ["retired stat: N+", () => run(withPractice("data", { intro: "280+ real-time pipelines." })), /"N\+" figure/],
  ["retired stat: percent", () => run(withPractice("ai", { intro: "100% responsible AI." })), /percentage/],
  ["retired claim: data lakes", () => run(withPractice("data", { intro: "We run 14 data lakes." })), /nothing on file/],
  ["retired claim: luxury-grade", () => run(withPractice("web", { headline: "Luxury-grade digital products." })), /nothing on file/],

  ["page no longer uses PracticePage", () => wiring(["app/services/web-design-development/page.tsx", "<PracticePage", "<div"]), /does not render/],
  ["page renders the wrong practice", () => wiring(["app/services/robotics-automation/page.tsx", 'practiceById("robotics")', 'practiceById("web")']), /does not render practiceById\("robotics"\)/],
  ["slug out of SERVICE_SLUGS", () => wiring(["lib/site.ts", '  "data-analytics-science",\n', ""]), /not in SERVICE_SLUGS/],
  ["share card missing", () => wiring(["public/media/og/data.png", "", null]), /share card/],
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
  console.log(`PASS  ${passed}/${cases.length} practice tests`);
  process.exit(0);
}
console.error(`FAIL  ${failed.length}/${cases.length} practice tests`);
for (const { name, problems, expect } of failed) {
  console.error(`  ${name}  (expected ${expect === 0 ? "no problems" : expect})`);
  for (const p of problems) console.error(`      ${p}`);
}
process.exit(1);
