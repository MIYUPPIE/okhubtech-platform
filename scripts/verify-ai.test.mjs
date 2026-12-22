#!/usr/bin/env node
/**
 * Gate tests for scripts/verify-ai.mjs. Starts from the real lib/ai.ts and
 * breaks one thing per case.
 *
 * Deterministic, offline. Node 22.6+.  node scripts/verify-ai.test.mjs
 */

import process from "node:process";

import { checkAi, loadAi, portfolioTitle, productSlugs } from "./verify-ai.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const real = await loadAi(ROOT);
const products = productSlugs(ROOT);
const titleOf = (s) => portfolioTitle(ROOT, s);
const base = () => structuredClone({ ...real });
const run = (ai) => checkAi(ai, products, titleOf);
const withCap = (slug, patch) => {
  const d = base();
  d.CAPABILITIES = d.CAPABILITIES.map((c) => (c.slug === slug ? { ...c, ...patch } : c));
  return d;
};

const cases = [
  ["baseline passes", () => run(base()), 0],
  ["product slug gone", () => run(withCap("vision", { products: ["smarteyes", "no-such-product"] })), /"no-such-product" is not in lib\/products.ts/],
  ["portfolio page gone", () => run(withCap("vision", { portfolio: [{ slug: "no-such", title: "X" }] })), /"no-such" has no page/],
  ["portfolio title drifted", () => run(withCap("speech", { portfolio: [{ slug: "speech-emotion", title: "Emotion AI" }] })), /is titled "Speech Emotion Recognition"/],
  ["capability with no work", () => run(withCap("offline", { products: [], portfolio: [] })), /shows no work/],
  ["duplicate capability", () => { const d = base(); d.CAPABILITIES = [...d.CAPABILITIES, d.CAPABILITIES[0]]; return run(d); }, /duplicate slug/],
  ["bad slug", () => run(withCap("vision", { slug: "Computer Vision" })), /slug is not/],
  ["too few capabilities", () => { const d = base(); d.CAPABILITIES = d.CAPABILITIES.slice(0, 2); return run(d); }, /only 2 capabilities/],
  ["old /ai stat: N+", () => run(withCap("speech", { summary: "9+ custom LLMs." })), /"N\+" figure/],
  ["old /ai stat: percent", () => run({ ...base(), AI_INTRO: "100% responsible AI." }), /percentage/],
  ["old /ai claim: sovereign", () => run({ ...base(), AI_INTRO: "Sovereign LLM deployment." }), /nothing on file/],
  ["long description", () => run({ ...base(), AI_DESCRIPTION: "x".repeat(170) }), /170 characters/],
  ["short description", () => run({ ...base(), AI_DESCRIPTION: "AI." }), /3 characters/],
  ["wrong path", () => run({ ...base(), AI_PATH: "/ai" }), /AI_PATH is \/ai/],
  ["no steps", () => run({ ...base(), AI_STEPS: [] }), /fewer than 3/],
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
  console.log(`PASS  ${passed}/${cases.length} ai tests`);
  process.exit(0);
}
console.error(`FAIL  ${failed.length}/${cases.length} ai tests`);
for (const { name, problems, expect } of failed) {
  console.error(`  ${name}  (expected ${expect === 0 ? "no problems" : expect})`);
  for (const p of problems) console.error(`      ${p}`);
}
process.exit(1);
