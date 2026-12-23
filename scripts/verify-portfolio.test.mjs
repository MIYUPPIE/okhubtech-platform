#!/usr/bin/env node
/**
 * Gate tests for scripts/verify-portfolio.mjs. Starts from the real
 * lib/portfolio.ts, breaks one thing per case, and asserts the checker
 * catches it.
 *
 * Deterministic, offline.  node scripts/verify-portfolio.test.mjs
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

import { knownRoutes } from "./verify-lab.mjs";
import { checkPortfolio, checkPortfolioPage, checkWiring, loadPortfolio, repoEnv } from "./verify-portfolio.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { PORTFOLIO, PORTFOLIO_PAGE, PORTFOLIO_TOKENS, fillPortfolioTokens } = await loadPortfolio(ROOT);
const env = repoEnv(ROOT);
const routes = knownRoutes(ROOT);
const tokens = Object.keys(PORTFOLIO_TOKENS);

const items = (slug, patch) => structuredClone(PORTFOLIO).map((p) => (p.slug === slug ? { ...p, ...patch } : p));
const run = (list) => checkPortfolio(list, env);
const page = (patch) => checkPortfolioPage(patch(structuredClone(PORTFOLIO_PAGE)), routes, tokens);
const drop = (obj, key) => {
  const rest = { ...obj };
  delete rest[key];
  return rest;
};
const hydro = PORTFOLIO.find((p) => p.slug === "hydroponics");

/** A throwaway repository for the wiring checks. */
function fakeRepo({ slugs, pages = [], api = false, routeFiles = true }) {
  const root = mkdtempSync(join(tmpdir(), "verify-portfolio-"));
  mkdirSync(join(root, "lib"), { recursive: true });
  writeFileSync(join(root, "lib/site.ts"), `export const PORTFOLIO_SLUGS = [\n${slugs.map((s) => `  "${s}",`).join("\n")}\n] as const;\n`);
  const files = routeFiles ? ["app/portfolio/[slug]/page.tsx", "app/portfolio/view/page.tsx", "app/portfolio/page.tsx"] : [];
  for (const f of [...files, ...pages.map((s) => `app/portfolio/${s}/page.tsx`), ...(api ? ["app/api/portfolio/route.ts"] : [])]) {
    mkdirSync(join(root, f, ".."), { recursive: true });
    writeFileSync(join(root, f), "export default 1;\n");
  }
  return root;
}
function wiring(opts, seed = ["a", "b"]) {
  const root = fakeRepo(opts);
  try {
    return checkWiring(root, seed);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const cases = [
  ["baseline items pass", () => run(PORTFOLIO), 0],
  ["baseline page passes", () => page((d) => d), 0],
  ["baseline wiring passes", () => checkWiring(ROOT, PORTFOLIO.map((p) => p.slug)), 0],
  ["count line fills", () => (fillPortfolioTokens("{projects} and {withFiles}", PORTFOLIO) === `${PORTFOLIO.length} and 3` ? [] : ["not filled"]), 0],

  // 1. unsourced figures and claims
  ["N+ figure in an impact line", () => run(items("iot-home", { impact: "Installed in 500+ homes across the city." })), /"N\+" figure/],
  ["N+ figure in a spec", () => run(items("hydroponics", { specs: [{ label: "Sites", value: "40+ farms" }] })), /"N\+" figure/],
  ["impact claim", () => run(items("smart-campus", { intro: "A campus system that won awards for the team that built it in Ibadan." })), /unsourced impact claim/],
  ["a scale claim nobody measured", () => run(items("ai-agriculture", { impact: "Helped hundreds of farmers raise their yields." })), /scale claim with no source/],
  ["protected millions", () => run(items("credit-card-fraud", { impact: "Protected millions in digital assets." })), /scale claim with no source/],
  ["an accuracy figure", () => run(items("credit-card-fraud", { summary: "Fraud detection with a 99.8% accuracy rate on live cards." })), /accuracy or success figure/],
  ["high-accuracy", () => run(items("sign-language-educator", { features: ["High-accuracy CNN classification"] })), /accuracy or success figure/],
  ["a superlative", () => run(items("speech-emotion", { impact: "Revolutionized customer service quality assurance." })), /superlative with no source/],
  ["a new standard", () => run(items("smart-campus", { impact: "Setting a new standard for smart campuses." })), /superlative with no source/],
  ["a laser power setting is not a claim", () => run(items("serving-robot", {})), 0],
  ["claim on the index", () => page((d) => ({ ...d, hero: { ...d.hero, intro: "Over 300 students trained by the people who built these." } })), /unsourced impact claim/],

  ["em dash", () => run(items("iot-home", { summary: "Smart home \u2014 lights, locks and climate on one hub." })), /em dash/],

  // 2. broken pictures
  ["card picture missing", () => run(items("iot-home", { card: { src: "/media/portfolio/nope.webp", alt: "x" } })), /card\.src .* not in public/],
  ["page picture missing", () => run(items("iot-home", { image: { src: "/media/portfolio/nope.webp", alt: "x" } })), /image\.src .* not in public/],
  ["build file missing", () => run(items("hydroponics", { artifacts: [{ src: "/media/projects/hydroponics/99.webp", alt: "A drawing of it", caption: "x" }] })), /artifacts\[0\]\.src .* not in public/],
  ["external picture", () => run(items("iot-home", { card: { src: "https://example.com/a.webp", alt: "x" } })), /not a path under public/],
  ["share image missing", () => run(items("iot-home", { seo: { ...PORTFOLIO[0].seo, ogSlug: "nope" } })), /share image/],

  // 3. dead links
  ["dead link on the index", () => page((d) => ({ ...d, cta: { ...d.cta, primary: { label: "Go", href: "/nowhere" } } })), /not a page on the site/],
  ["same page twice", () => page((d) => ({ ...d, hero: { ...d.hero, secondary: { label: "Contact", href: "/contact/" } } })), /both buttons open the same page/],

  // 4. duplicates
  ["duplicate slug", () => run([...structuredClone(PORTFOLIO), structuredClone(PORTFOLIO[1])]), /duplicate slug/],
  ["duplicate title", () => run(items("iot-home", { title: "Hydroponics automation" })), /is used by another project/],
  ["bad slug", () => run(items("iot-home", { slug: "IoT_Home" })), /lowercase-with-hyphens/],
  ["tag twice", () => run(items("iot-home", { tags: ["IoT", "iot"] })), /tag is listed twice/],
  ["build file twice", () => run(items("hydroponics", { artifacts: [hydro.artifacts[0], hydro.artifacts[0]] })), /listed twice/],

  // 5. half-filled build files
  ["build files without a heading", () => run(structuredClone(PORTFOLIO).map((p) => (p.slug === "hydroponics" ? drop(p, "artifactsHeading") : p))), /need a heading/],
  ["heading without build files", () => run(items("iot-home", { artifactsHeading: "How it was built" })), /with no build files/],

  // 6. tokens
  ["unknown token", () => page((d) => ({ ...d, hero: { ...d.hero, counts: "{clients} clients" } })), /\{clients\} is not a known value/],

  // 7. wiring
  ["slug list drifts (extra)", () => wiring({ slugs: ["a", "b", "c"] }), /lists "c"/],
  ["slug list drifts (missing)", () => wiring({ slugs: ["a"] }), /"b", missing from lib\/site\.ts/],
  ["hand-written page left behind", () => wiring({ slugs: ["a", "b"], pages: ["a"] }), /hand-written page/],
  ["old API route back", () => wiring({ slugs: ["a", "b"], api: true }), /app\/api\/portfolio is back/],
  ["route files missing", () => wiring({ slugs: ["a", "b"], routeFiles: false }), /\[slug\]\/page\.tsx missing/],
];

let failed = 0;
for (const [name, fn, expect] of cases) {
  const problems = fn();
  const ok = expect === 0 ? problems.length === 0 : problems.some((p) => expect.test(p));
  if (!ok) {
    failed++;
    console.error(`FAIL  ${name}\n      got: ${JSON.stringify(problems).slice(0, 400)}`);
  }
}
if (failed > 0) {
  console.error(`\nverify-portfolio.test: ${failed} of ${cases.length} failed`);
  process.exit(1);
}
console.log(`PASS  verify-portfolio.test: ${cases.length} cases`);
