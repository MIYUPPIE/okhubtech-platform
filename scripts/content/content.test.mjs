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

test("an empty or mislabelled payload is refused", () => {
  assert.ok(readPayload("kits", "collection", { collection: "kits", version: "x", items: [] }).problems.length);
  assert.ok(readPayload("kits", "collection", { collection: "lab", version: "x", items: seed("kits") }).problems.length);
  assert.ok(readPayload("security", "document", { collection: "security", version: "x", document: null }).problems.length);
});

test("admin-edited /nfc, /bootcamp, /schools and /studio documents are used, and bad ones fall back to lib/", async () => {
  const edited = {
    nfc: (d) => { d.pricing.breaks["pvc-card"][0].unit = 9500; d.hero.title = "Design it. Price it. Order it today."; },
    bootcamp: (d) => { d.cohort.name = "4IR Bootcamp, cohort 3"; d.hero.intro = "{BuildCount} builds in {cohortName}."; },
    schools: (d) => { d.cta.title = "Ask for a proposal."; d.parts.items.pop(); },
    studio: (d) => { d.numbers.items = [{ count: "kits", label: "Kits on sale" }]; d.hero.stats = []; },
  };
  for (const [name, change] of Object.entries(edited)) {
    const doc = structuredClone(seed(name));
    change(doc);
    const { snapshot, refused } = await sync({ api: "http://api.test", fetcher: stubApi({ [name]: doc }), ...quiet });
    assert.deepEqual(refused, [], name);
    assert.deepEqual(snapshot.collections[name].data, doc, name);
  }

  const bad = (name, change) => {
    const doc = structuredClone(seed(name));
    change(doc);
    return [name, doc];
  };
  for (const [why, [name, doc]] of Object.entries({
    "a rising NFC price break": bad("nfc", (d) => { d.pricing.breaks.keyfob[1].unit = 9000; }),
    "an NFC form priced twice and one lost": bad("nfc", (d) => { d.forms[1].id = "pvc-card"; }),
    "a fractional NFC price": bad("nfc", (d) => { d.pricing.doubleSided = 300.5; }),
    "a typed bootcamp count token": bad("bootcamp", (d) => { d.hero.intro = "{six} builds."; }),
    "an N+ figure on /bootcamp": bad("bootcamp", (d) => { d.follow.title = "Followed by 10,000+ people."; }),
    "a pathway kit that does not exist": bad("schools", (d) => { d.studentLab.pathway[0].kits = ["no-such-kit"]; }),
    "a guarantee on /schools": bad("schools", (d) => { d.roles.okhub.push("Results guaranteed"); }),
    "an anchor /schools does not render": bad("schools", (d) => { d.hero.onThisPage[0].href = "#fees"; }),
    "the old impact strip": bad("studio", (d) => { d.numbers.items[0].label = "Jobs enabled"; }),
    "the old hero stat": bad("studio", (d) => { d.hero.stats[0].label = "500+ Trained"; }),
    "a count the site cannot make": bad("studio", (d) => { d.numbers.items[0].count = "partners"; }),
    "a studio link to a page the site lacks": bad("studio", (d) => { d.cta.secondary.href = "/research"; }),
  })) {
    const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ [name]: doc }), ...quiet });
    assert.deepEqual(refused, [name], why);
  }
});

test("a /schools pathway kit is checked against the kits the API served", async () => {
  const kits = seed("kits").filter((k) => k.slug !== "ignite-genesis");
  const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ kits }), ...quiet });
  assert.ok(refused.includes("schools"), "schools still names ignite-genesis");
});

test("the API's token lists for the page documents match the site's", async () => {
  const rules = JSON.parse(readFileSync(join(ROOT, "services/api/resources/contracts/content/rules.json"), "utf8"));
  const { BOOTCAMP_TOKENS } = await import(join(ROOT, "lib/bootcamp-page.ts"));
  const { SCHOOLS_TOKENS } = await import(join(ROOT, "lib/schools.ts"));
  const { STUDIO_TOKENS } = await import(join(ROOT, "lib/studio.ts"));
  assert.deepEqual(rules.tokens.bootcamp, Object.keys(BOOTCAMP_TOKENS));
  assert.deepEqual(rules.tokens.schools, Object.keys(SCHOOLS_TOKENS));
  assert.deepEqual(rules.tokens.studio, Object.keys(STUDIO_TOKENS));
  assert.equal(rules.tokens.nfc, undefined, "/nfc takes no tokens");
});
