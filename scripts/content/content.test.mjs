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

test("an admin-edited home hero is used, and a bad one falls back to lib/", async () => {
  const hero = seed("home-hero");
  assert.ok(!("eyebrow" in hero), "the seed hero has no line above the headline");

  const edited = { ...hero, eyebrow: "Mokola, Ibadan", headline: "We train people and secure sites across Nigeria." };
  const ok = await sync({ api: "http://api.test", fetcher: stubApi({ "home-hero": edited }), ...quiet });
  assert.deepEqual(ok.refused, []);
  assert.deepEqual(ok.snapshot.collections["home-hero"].data, edited);

  for (const [why, bad] of [
    ["an N+ figure", { ...hero, summary: `${hero.summary} 500+ learners.` }],
    ["a button to a page the site lacks", { ...hero, primary: { label: "Quote", href: "/quote" } }],
    ["an external button", { ...hero, secondary: { label: "Shop", href: "https://example.com" } }],
    ["an empty eyebrow", { ...hero, eyebrow: "" }],
  ]) {
    const { refused } = await sync({ api: "http://api.test", fetcher: stubApi({ "home-hero": bad }), ...quiet });
    assert.deepEqual(refused, ["home-hero"], why);
  }
});

test("an empty or mislabelled payload is refused", () => {
  assert.ok(readPayload("kits", "collection", { collection: "kits", version: "x", items: [] }).problems.length);
  assert.ok(readPayload("kits", "collection", { collection: "lab", version: "x", items: seed("kits") }).problems.length);
  assert.ok(readPayload("security", "document", { collection: "security", version: "x", document: null }).problems.length);
});
