#!/usr/bin/env node
/**
 * Gate tests for scripts/verify-pages.mjs and the pieces it guards: the six
 * older service pages ("services"), /about and /contact ("pages") and the
 * contact details applied at build ("site").
 *
 * Proves each check fires on the shape of bug it exists for and stays quiet
 * on the copy the site ships, that note links and tokens render as written,
 * and that next.config.ts hands the build the admin's contact details only
 * when the content sync accepted them.
 *
 * Deterministic, offline.  node scripts/verify-pages.test.mjs
 */

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { checkCompanyPages, checkServicePages, checkSiteContact, contextFor, findProblems } from "./verify-pages.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const load = (rel) => import(pathToFileURL(join(ROOT, rel)).href);
const { SERVICE_PAGES, noteParts } = await load("lib/service-pages.ts");
const { PAGES, fillDeep, fillPageTokens } = await load("lib/pages.ts");
const { CONTACT_DEFAULTS } = await load("lib/contact.ts");
const ctx = await contextFor(ROOT);

let passed = 0;
const failed = [];
function check(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (err) {
    failed.push(`${name}: ${err.message}`);
  }
}
const clone = (v) => structuredClone(v);
const fires = (problems, needle, name) => {
  assert.ok(problems.some((p) => p.includes(needle)), `${name}: expected a problem containing "${needle}", got ${JSON.stringify(problems)}`);
};

const libProblems = await findProblems(ROOT);
check("lib/ passes every check", () => assert.deepEqual(libProblems, []));

// --- services ---------------------------------------------------------------
const services = (change) => {
  const d = clone(SERVICE_PAGES);
  change(d);
  return checkServicePages(d, ctx);
};
check("services: clean", () => assert.deepEqual(services(() => undefined), []));
check("services: N+ figure", () => fires(services((d) => { d[0].tagline = "Trusted by 200+ clients."; }), 'an "N+" figure', "n+"));
check("services: impact claim", () => fires(services((d) => { d[1].offers.push("Industry partners across Nigeria"); }), "impact claim", "claim"));
check("services: typed phone", () => fires(services((d) => { d[1].offers[0] = "Call 08012345678"; }), "typed phone number", "phone"));
check("services: typed email", () => fires(services((d) => { d[1].offers[0] = "Mail sales@example.com"; }), "typed email address", "email"));
check("services: note link to a missing page", () => fires(services((d) => { d[0].notes[1].body = "See [the blog](/blog)."; }), "/blog is not a page", "link"));
check("services: note link off-site", () => fires(services((d) => { d[0].notes[1].body = "See [x](https://example.com)."; }), "must link to a page on this site", "ext"));
check("services: note link with an anchor resolves", () => assert.deepEqual(services((d) => { d[0].notes[1].body = "See [CCTV](/services/cctv-surveillance#training)."; }), []));
check("services: missing page", () => fires(checkServicePages(SERVICE_PAGES.slice(1), ctx), "missing", "missing"));
check("services: page with no route", () => fires(services((d) => { d.push({ ...d[1], slug: "quantum" }); }), "quantum", "route"));
check("services: duplicate slug", () => fires(services((d) => { d.push(clone(d[1])); }), "appears twice", "dupe"));
check("services: duplicate offer", () => fires(services((d) => { d[1].offers.push(d[1].offers[0]); }), "offers", "offer"));

// --- pages ------------------------------------------------------------------
const pages = (change) => {
  const d = clone(PAGES);
  change(d);
  return checkCompanyPages(d, ctx);
};
check("pages: clean", () => assert.deepEqual(pages(() => undefined), []));
check("pages: N+ figure", () => fires(pages((d) => { d.about.highlights[0].value = "500+"; }), 'an "N+" figure', "n+"));
check("pages: impact claim", () => fires(pages((d) => { d.about.story.body += " 300 students trained."; }), "impact claim", "claim"));
check("pages: typed phone", () => fires(pages((d) => { d.contact.highlights[0].value = "+2349069958990"; }), "typed phone number", "phone"));
check("pages: typed email", () => fires(pages((d) => { d.contact.channels[0].detail = "info@okhubtech.com"; }), "typed email address", "email"));
check("pages: unknown token", () => fires(pages((d) => { d.about.highlights[0].value = "{kitCount}"; }), "{kitCount} is not a known value", "token"));
check("pages: link token in text", () => fires(pages((d) => { d.contact.description = "Write to {mailto} any time."; }), "is a link", "linktext"));
check("pages: text token as a link", () => fires(pages((d) => { d.contact.cta.href = "{email}"; }), "is not a link", "textlink"));
check("pages: external link", () => fires(pages((d) => { d.contact.cta.href = "https://example.com"; }), "must be a page on this site", "ext"));
check("pages: missing page", () => fires(pages((d) => { d.contact.resources[0].href = "/careers"; }), "/careers is not a page or a file", "route"));
check("pages: missing file", () => fires(pages((d) => { d.about.resources[0].href = "/media/docs/nope.pdf"; }), "is not a page or a file", "file"));
check("pages: photo not on disk", () => fires(pages((d) => { d.about.photo.src = "/media/nope.webp"; }), "about.photo.src", "photo"));
check("pages: same two buttons", () => fires(pages((d) => { d.about.secondaryCta.href = d.about.cta.href; }), "both buttons", "buttons"));
check("pages: channel twice", () => fires(pages((d) => { d.contact.channels.push(clone(d.contact.channels[0])); }), "contact.channels", "channel"));
check("pages: form option twice", () => fires(pages((d) => { d.contact.form.options.push(clone(d.contact.form.options[0])); }), "contact.form.options", "option"));
check("pages: contact link tokens accepted", () => assert.deepEqual(pages((d) => { d.about.secondaryCta.href = "{whatsapp}"; }), []));

// --- site -------------------------------------------------------------------
const site = (change) => {
  const d = clone(CONTACT_DEFAULTS);
  change(d);
  return checkSiteContact(d);
};
check("site: clean", () => assert.deepEqual(site(() => undefined), []));
check("site: display number differs", () => fires(site((d) => { d.phoneDisplay = "+234 906 995 8991"; }), "not the same number", "num"));
check("site: display number without country code", () => fires(site((d) => { d.phoneDisplay = "2349069958990"; }), "country code", "cc"));
check("site: dead domain", () => fires(site((d) => { d.email = "hello@okhub.tech"; }), "okhub.tech", "domain"));
check("site: retired number", () => fires(site((d) => { d.phoneE164 = "+2348081130222"; d.phoneDisplay = "+234 808 113 0222"; }), "retired", "retired"));
check("site: a new number that matches passes", () => assert.deepEqual(site((d) => { d.phoneE164 = "+2348000000001"; d.phoneDisplay = "+234 800 000 0001"; }), []));

// --- rendering helpers ------------------------------------------------------
check("noteParts: text and links in order", () =>
  assert.deepEqual(noteParts("Ready? [Contact our 3D team](/contact) to start."), [
    { text: "Ready? " },
    { text: "Contact our 3D team", href: "/contact" },
    { text: " to start." },
  ]),
);
check("noteParts: plain text is one part", () => assert.deepEqual(noteParts("Just prose."), [{ text: "Just prose." }]));
check("noteParts: an off-site link stays text", () => assert.deepEqual(noteParts("[x](https://e.com)"), [{ text: "[x](https://e.com)" }]));
const facts = Object.fromEntries(Object.keys((await load("lib/pages.ts")).PAGE_TOKENS).map((k) => [k, `<${k}>`]));
check("fillPageTokens: known filled, unknown kept", () => assert.equal(fillPageTokens("{email} {nope}", facts), "<email> {nope}"));
check("fillDeep: fills nested strings and keeps shape", () => {
  const out = fillDeep({ a: ["{phone}", { b: "{tel}" }], n: 1 }, facts);
  assert.deepEqual(out, { a: ["<phone>", { b: "<tel>" }], n: 1 });
});

// --- next.config.ts hands the build the accepted contact details --------------
async function envFrom(snapshot) {
  const dir = mkdtempSync(join(tmpdir(), "site-env-"));
  const cwd = process.cwd();
  try {
    if (snapshot !== undefined) {
      mkdirSync(join(dir, ".content"));
      writeFileSync(join(dir, ".content/snapshot.json"), typeof snapshot === "string" ? snapshot : JSON.stringify(snapshot));
    }
    process.chdir(dir);
    const mod = await import(`${pathToFileURL(join(ROOT, "next.config.ts")).href}?t=${Math.random()}`);
    return mod.default.env.OKHUB_SITE_CONTACT;
  } finally {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  }
}
const edited = { ...clone(CONTACT_DEFAULTS), email: "hello@okhubtech.com" };
const envCases = [
  ["no snapshot: empty, defaults apply", await envFrom(undefined), ""],
  ["snapshot without site: empty", await envFrom({ collections: { kits: { version: "v", data: [] } } }), ""],
  ["unreadable snapshot: empty", await envFrom("{oops"), ""],
  ["accepted site copy: passed through", await envFrom({ collections: { site: { version: "v", data: edited } } }), JSON.stringify(edited)],
];
for (const [name, got, want] of envCases) check(`next.config: ${name}`, () => assert.equal(got, want));

if (failed.length === 0) {
  console.log(`PASS  ${passed}/${passed} pages gate tests (services, about/contact, contact details, build env)`);
  process.exit(0);
}
console.error(`FAIL  ${failed.length} of ${passed + failed.length} pages gate tests`);
for (const f of failed) console.error(`  ${f}`);
process.exit(1);
