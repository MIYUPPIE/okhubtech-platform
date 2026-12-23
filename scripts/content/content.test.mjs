#!/usr/bin/env node
/**
 * Gate tests for the content pipeline between the PHP API and the site.
 * Offline and deterministic: the API is replaced by a stub that serves the
 * committed seed files.
 *
 *   node scripts/content/content.test.mjs
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { ROOT, readPayload, sync } from "./sync-content.mjs";
import { validators } from "./validators.mjs";

const registry = JSON.parse(readFileSync(join(ROOT, "contracts/content/registry.json"), "utf8"));
const seed = (name) => JSON.parse(readFileSync(join(ROOT, "services/api/database/content", `${name}.json`), "utf8"));
const names = Object.keys(registry.collections);

/** A stub API serving the seeds, with optional per-collection overrides. */
function stubApi(overrides = {}) {
  return async (url) => {
    const name = url.split("/").pop();
    if (overrides[name] instanceof Error) throw overrides[name];
    const kind = registry.collections[name].kind;
    const data = overrides[name] ?? seed(name);
    return kind === "document"
      ? { collection: name, kind, version: "v-test", document: data }
      : { collection: name, kind, version: "v-test", items: data };
  };
}

const quiet = { log: () => undefined };

test("the committed contract matches the TypeScript types, gate rules and lib data", () => {
  execFileSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", join(ROOT, "scripts/content/build-contract.mjs"), "--check"], {
    stdio: "pipe",
  });
});

test("every seed item passes its schema", () => {
  for (const name of names) {
    const items = registry.collections[name].kind === "document" ? [seed(name)] : seed(name);
    for (const item of items) assert.ok(validators[name](item), `${name}: ${JSON.stringify(validators[name].errors)}`);
  }
});

test("the API copy of every collection is used when it passes", async () => {
  const { snapshot, refused } = await sync({ api: "http://api.test", fetcher: stubApi(), ...quiet });
  assert.deepEqual(refused, []);
  assert.deepEqual(Object.keys(snapshot.collections).sort(), [...names].sort());
  assert.deepEqual(snapshot.collections.kits.data, seed("kits"));
});

test("no API configured means every page uses lib/", async () => {
  const { snapshot, refused } = await sync({ api: null, ...quiet });
  assert.deepEqual(snapshot.collections, {});
  assert.deepEqual(refused.sort(), [...names].sort());
});

test("an unreachable API falls back per collection", async () => {
  const { snapshot, refused } = await sync({ api: "http://api.test", fetcher: stubApi({ lab: new Error("ECONNREFUSED") }), ...quiet });
  assert.deepEqual(refused, ["lab"]);
  assert.ok(snapshot.collections.products);
});

test("content that breaks the schema is refused", async () => {
  const kits = seed("kits").map((k, i) => (i === 0 ? { ...k, price: "free" } : k));
  const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ kits }), ...quiet });
  assert.deepEqual(refused, ["kits"]);
});

test("content the schema allows but a site gate rejects is refused", async () => {
  // A reel id the site does not have: the PHP API cannot know REELS.
  const products = seed("products").map((p, i) => (i === 0 ? { ...p, reel: "NOT_A_REEL" } : p));
  const logs = [];
  const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ products }), log: (s) => logs.push(s) });
  assert.ok(refused.includes("products"));
  assert.ok(logs.some((l) => l.includes("NOT_A_REEL")), "the refusal says why");
});

test("a practice that names a product the API no longer serves is refused", async () => {
  const practices = seed("practices");
  const named = practices.flatMap((p) => p.groups.flatMap((g) => g.work)).find((w) => w.kind === "product").slug;
  const products = seed("products").filter((p) => p.slug !== named);
  const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ products }), ...quiet });
  assert.ok(refused.includes("practices"), `practices still link to ${named}`);
  assert.ok(!refused.includes("products"));
});

test("a price on the CCTV page is refused", async () => {
  const security = seed("security");
  const changed = { ...security, QUOTE_CHECKLIST: [...security.QUOTE_CHECKLIST, "Cameras from N45,000"] };
  const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ security: changed }), ...quiet });
  assert.deepEqual(refused, ["security"]);
});

test("an admin-edited home page is used, and a bad one falls back to lib/", async () => {
  const home = seed("home");
  assert.ok(!("eyebrow" in home.hero), "the seed hero has no line above the headline");

  const edited = structuredClone(home);
  edited.hero.eyebrow = "Mokola, Ibadan";
  edited.faq.items[0].q = "Where can I find you?";
  edited.shop.offers[0].price = "Kits from {kitFrom}";
  const ok = await sync({ api: "http://api.test", fetcher: stubApi({ home: edited }), ...quiet });
  assert.deepEqual(ok.refused, []);
  assert.deepEqual(ok.snapshot.collections.home.data, edited);

  const bad = (change) => {
    const doc = structuredClone(home);
    change(doc);
    return doc;
  };
  for (const [why, doc] of [
    ["an N+ figure", bad((d) => { d.hero.summary += " 500+ learners."; })],
    ["a typed price", bad((d) => { d.shop.offers[0].price = "From \u20a638,000"; })],
    ["an unknown token", bad((d) => { d.faq.items[0].a = "Call {mobile}."; })],
    ["a link to a page the site lacks", bad((d) => { d.practices.items[0].href = "/services/quantum"; })],
    ["an external button", bad((d) => { d.hero.secondary = { label: "Shop", href: "https://example.com" }; })],
    ["an empty eyebrow", bad((d) => { d.hero.eyebrow = ""; })],
    ["a fifth audience lane", bad((d) => { d.audiences.items.push({ ...d.audiences.items[0] }); })],
    ["a proof count the site does not have", bad((d) => { d.proof.items[0].count = "awards"; })],
  ]) {
    const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ home: doc }), ...quiet });
    assert.deepEqual(refused, ["home"], why);
  }
});

test("the API's token list matches the site's", async () => {
  const rules = JSON.parse(readFileSync(join(ROOT, "services/api/resources/contracts/content/rules.json"), "utf8"));
  const { HOME_TOKENS } = await import(join(ROOT, "lib/home.ts"));
  assert.deepEqual(rules.tokens.home, Object.keys(HOME_TOKENS));
});

test("an admin-edited portfolio is used, and a bad one falls back to lib/", async () => {
  const portfolio = seed("portfolio");
  const edited = structuredClone(portfolio);
  edited[0].intro = "A serving robot for restaurants, edited in the admin to say it more plainly than before.";
  edited.push({ ...structuredClone(edited.at(-1)), slug: "new-build", title: "A new build" });
  const ok = await sync({ api: "http://api.test", fetcher: stubApi({ portfolio: edited }), ...quiet });
  assert.deepEqual(ok.refused, []);
  assert.deepEqual(ok.snapshot.collections.portfolio.data, edited);

  const bad = (change) => {
    const items = structuredClone(portfolio);
    change(items);
    return items;
  };
  for (const [why, items] of [
    ["an N+ figure", bad((d) => { d[0].impact = "Serves 200+ tables a day."; })],
    ["an unsourced impact claim", bad((d) => { d[1].intro += " Hundreds of students trained on it."; })],
    ["a picture not in public/", bad((d) => { d[2].card.src = "/media/portfolio/missing.webp"; })],
    ["a build file not in public/", bad((d) => { d[0].artifacts[0].src = "/media/projects/serving-robot/missing.webp"; })],
    ["a share image that does not exist", bad((d) => { d[3].seo.ogSlug = "missing"; })],
    ["a duplicate slug", bad((d) => { d.push(structuredClone(d[0])); })],
    ["build files with no heading", bad((d) => { delete d[0].artifactsHeading; })],
    ["an external picture", bad((d) => { d[4].image.src = "https://example.com/a.webp"; })],
    ["one feature", bad((d) => { d[4].features = ["Only one line"]; })],
  ]) {
    const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ portfolio: items }), ...quiet });
    assert.deepEqual(refused, ["portfolio"], why);
  }
});

test("an admin-edited portfolio index is used, and a bad one falls back to lib/", async () => {
  const page = seed("portfolio-page");
  const edited = structuredClone(page);
  edited.hero.title = "Work we have shipped";
  edited.hero.counts = "{projects} builds, {withFiles} with the drawings.";
  const ok = await sync({ api: "http://api.test", fetcher: stubApi({ "portfolio-page": edited }), ...quiet });
  assert.deepEqual(ok.refused, []);
  assert.deepEqual(ok.snapshot.collections["portfolio-page"].data, edited);

  const bad = (change) => {
    const doc = structuredClone(page);
    change(doc);
    return doc;
  };
  for (const [why, doc] of [
    ["a typed count", bad((d) => { d.hero.counts = "40+ projects shipped so far."; })],
    ["an unknown token", bad((d) => { d.hero.counts = "{clients} clients so far."; })],
    ["a link to a page the site lacks", bad((d) => { d.cta.secondary.href = "/case-studies"; })],
    ["both buttons to one page", bad((d) => { d.hero.secondary.href = d.hero.primary.href; })],
    ["an em dash", bad((d) => { d.more.title = "More \u2014 projects"; })],
  ]) {
    const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ "portfolio-page": doc }), ...quiet });
    assert.deepEqual(refused, ["portfolio-page"], why);
  }
});

test("the API's portfolio token list matches the site's", async () => {
  const rules = JSON.parse(readFileSync(join(ROOT, "services/api/resources/contracts/content/rules.json"), "utf8"));
  const { PORTFOLIO_TOKENS } = await import(join(ROOT, "lib/portfolio.ts"));
  assert.deepEqual(rules.tokens["portfolio-page"], Object.keys(PORTFOLIO_TOKENS));
});

test("an empty or mislabelled payload is refused", () => {
  assert.ok(readPayload("kits", "collection", { collection: "kits", version: "x", items: [] }).problems.length);
  assert.ok(readPayload("kits", "collection", { collection: "lab", version: "x", items: seed("kits") }).problems.length);
  assert.ok(readPayload("security", "document", { collection: "security", version: "x", document: null }).problems.length);
});
