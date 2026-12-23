#!/usr/bin/env node
/**
 * Proves scripts/verify-programmes.mjs can fail: each case breaks one thing in a
 * copy of a seed document and expects the matching check to notice. The
 * first cases replay what /studio actually shipped before it was a document.
 *
 *   node scripts/verify-programmes.test.mjs
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import {
  checkBootcampDocument,
  checkNfcDocument,
  checkSchoolsDocument,
  checkStudioDocument,
  findProblems,
  loadSources,
} from "./verify-programmes.mjs";
import { knownRoutes } from "./verify-lab.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const src = await loadSources(ROOT);
const routes = knownRoutes(ROOT);
const kitSlugs = new Set(src.kits.KITS.map((k) => k.slug));

const studio = (doc) => checkStudioDocument(doc, routes, Object.keys(src.studio.STUDIO_TOKENS));
const bootcamp = (doc) => checkBootcampDocument(doc, routes, Object.keys(src.bootcamp.BOOTCAMP_TOKENS), src.bootcamp);
const schools = (doc) => checkSchoolsDocument(doc, routes, Object.keys(src.schools.SCHOOLS_TOKENS), kitSlugs, src.schools.SCHOOLS_SECTIONS);
const nfc = (doc) => checkNfcDocument(doc, src.nfc, routes);

/** A changed copy of a seed. */
const edit = (seed, change) => {
  const doc = structuredClone(seed);
  change(doc);
  return doc;
};

const refuses = (problems, re, why) => assert.ok(problems.some((p) => re.test(p)), `${why}: expected ${re}, got ${JSON.stringify(problems)}`);

test("every seed passes", async () => {
  assert.deepEqual(await findProblems(ROOT), []);
});

test("/studio refuses the figures it used to ship", () => {
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.hero.stats[0].label = "500+ Trained"; })), /"N\+" figure/, "the old hero stat");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.numbers.items[0].label = "Communities impacted"; })), /impact claim/, "the old impact strip");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.numbers.items[0].label = "Jobs enabled"; })), /impact claim/, "the old impact strip");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.numbers.note = "Over 15 awards won."; })), /impact claim/, "an awards claim");
});

test("/studio keeps its structure and links", () => {
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.levels.items[3].id = "primary"; })), /levels\.items: "training" appears 0 times/, "a lost level");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.numbers.items[1].count = d.numbers.items[0].count; })), /numbers\.items/, "a repeated count");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.services.catalogue[0].href = "/services/quantum"; })), /not a page on the site/, "a dead service link");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.cta.primary.href = "/nowhere"; })), /not a page on the site/, "a dead button");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.services.catalogue = d.services.catalogue.filter((s) => !s.href.includes("cctv")); })), /CCTV & Access Control/, "CCTV dropped from the services");
  refuses(studio(edit(src.studio.STUDIO, (d) => { d.bootcamp.intro = "{BuildTotal} builds."; })), /\{BuildTotal\} is not a known value/, "an unknown token");
});

test("/bootcamp refuses unknown tokens, figures and prices", () => {
  refuses(bootcamp(edit(src.bootcamp.BOOTCAMP_PAGE, (d) => { d.hero.intro = "{six} builds."; })), /\{six\} is not a known value/, "an unknown token");
  refuses(bootcamp(edit(src.bootcamp.BOOTCAMP_PAGE, (d) => { d.cta.title = "Join 300+ graduates."; })), /"N\+" figure/, "an N+ figure");
  refuses(bootcamp(edit(src.bootcamp.BOOTCAMP_PAGE, (d) => { d.cta.title = "Join for ₦25,000."; })), /typed naira price/, "a typed price");
  refuses(bootcamp(edit(src.bootcamp.BOOTCAMP_PAGE, (d) => { d.builds.loop[1].label = d.builds.loop[0].label; })), /builds\.loop/, "a repeated loop step");
});

test("/bootcamp refuses a cohort plan that does not add up, and the brief's words and numbers", () => {
  const B = src.bootcamp.BOOTCAMP_PAGE;
  const cases = [
    ["practical and theory off 100", (d) => { d.cohort.theoryPercent = 15; }, /must add up to 100%/],
    ["an age range that runs backwards", (d) => { d.cohort.ageMin = 17; }, /is not a range/],
    ["a week missing from the plan", (d) => { d.curriculum.months[1].weeks.pop(); }, /weeks are .* expected 1 to 16/],
    ["more weeks promised than planned", (d) => { d.cohort.weeks = 18; }, /expected 1 to 18/],
    ["a month out of order", (d) => { d.curriculum.months.reverse(); }, /months are 4, 3, 2, 1/],
    ["a month id used twice", (d) => { d.curriculum.months[1].id = "month-1"; }, /month id "month-1" is used twice/],
    ["marks that do not add up", (d) => { d.teach.assessment[0].weight = 40; }, /weights add up to 105%/],
    ["a timetable slot that runs backwards", (d) => { d.timetable.tables[0].slots[1].time = "10:30 to 9:20"; }, /does not run forwards/],
    ["a gap in the timetable", (d) => { d.timetable.tables[0].slots[2].time = "10:40 to 11:00"; }, /gap or overlap/],
    ["a theory-heavy timetable", (d) => { d.timetable.tables[1].slots[1].kind = "theory"; }, /theory is .* promises about 10%/],
    ["a fee both in and out", (d) => { d.fees.excludes.push("Instructor guidance"); }, /both included and not included/],
    ["the laptop dropped from the exclusions", (d) => { d.fees.excludes = d.fees.excludes.filter((x) => !/laptop/i.test(x)); }, /laptop must be listed as not included/],
    ["the laptop dropped from admission", (d) => { d.fees.admission = d.fees.admission.filter((x) => !/laptop/i.test(x)); }, /laptop requirement is missing/],
    ["a store price that runs backwards", (d) => { d.store.packages[0].priceMin = 30_000; }, /runs backwards/],
    ["a store package listed twice", (d) => { d.store.packages[1].id = d.store.packages[0].id; }, /package id .* used twice/],
    ["an anchor the page does not render", (d) => { d.hero.onThisPage[0].href = "#pricing"; }, /#pricing is not a section of \/bootcamp/],
    ["the word academy", (d) => { d.hero.title = "The OKHub Academy."; }, /not academy/],
    ["the word kids", (d) => { d.hero.intro = "Coding for kids aged {ageRange}."; }, /not kids/],
    ["an internal budget figure", (d) => { d.store.intro = "Store revenue funds the lab equipment budget."; }, /internal planning figure/],
  ];
  for (const [why, change, want] of cases) refuses(bootcamp(edit(B, change)), want, why);
  assert.deepEqual(bootcamp(B), [], "the seed passes");
});

test("/schools keeps anchors, kits, options and the catalogue's banned claims", () => {
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.hero.onThisPage[0].href = "#pricing"; })), /not a section of \/schools/, "a dead anchor");
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.parts.items[0].href = "#nowhere"; })), /not a section of \/schools/, "a dead read more");
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.studentLab.pathway[0].kits = ["no-such-kit"]; })), /not in the catalogue/, "an unknown kit");
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.staff.options[1].key = "intensive"; })), /"academy" appears 0 times/, "a lost training option");
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.roles.okhub.push("Exam results guaranteed"); })), /guarantee/, "a guarantee");
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.cta.body = "Our best-selling programme."; })), /popularity/, "a popularity claim");
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.cta.body = "Training is N150,000 per teacher."; })), /typed naira price/, "a training fee");
  refuses(schools(edit(src.schools.SCHOOLS, (d) => { d.labPacks.intro = "Save {discount}."; })), /\{discount\} is not a known value/, "an unknown token");
});

test("/nfc refuses a price table that cannot price an order", () => {
  const P = src.nfc.NFC;
  refuses(nfc(edit(P, (d) => { d.pricing.breaks.keyfob[1].unit = 9000; })), /costs more per card than the break before/, "a rising break");
  refuses(nfc(edit(P, (d) => { d.pricing.breaks.keyfob[0].minQty = 5; })), /start at 1 unit/, "a first break above 1");
  refuses(nfc(edit(P, (d) => { d.pricing.breaks.sticker[2].minQty = 10; })), /not above the break before/, "breaks out of order");
  refuses(nfc(edit(P, (d) => { d.pricing.setupFee = 3000.5; })), /setupFee: not a whole naira/, "a fractional fee");
  refuses(nfc(edit(P, (d) => { d.pricing.breaks.wristband = []; })), /wristband: no price breaks/, "an unpriced form");
  refuses(nfc(edit(P, (d) => { delete d.pricing.chip.ntag216; })), /chip\.ntag216/, "an unpriced chip");
  refuses(nfc(edit(P, (d) => { d.forms[1].id = "pvc-card"; })), /"wood-card" appears 0 times/, "a lost form");
  refuses(nfc(edit(P, (d) => { d.hero.intro = "Cards from ₦3,800, delivered."; })), /typed naira price/, "a price typed into the copy");
  refuses(nfc(edit(P, (d) => { d.forms[0].blurb = "Trusted by 500+ businesses."; })), /"N\+" figure/, "an N+ figure");
  refuses(nfc(edit(P, (d) => { d.hero.title = "From {nfcFrom}"; })), /this page takes none/, "a token on a page with none");
});

test("/nfc: the cost per card never rises with quantity, whatever the admin sets", () => {
  // Every break within the rules, yet a setup fee waived only at 600 units
  // and a deep 500 break: still never dearer per card at a bigger order.
  const doc = edit(src.nfc.NFC, (d) => { d.pricing.setupWaivedFrom = 600; d.pricing.setupFee = 90000; });
  assert.deepEqual(nfc(doc), []);
});

test("/nfc: an edited table prices the page, the PDF rows and the caption the same way", () => {
  const doc = edit(src.nfc.NFC, (d) => { d.pricing.breaks["pvc-card"][2].unit = 5500; d.forms[0].label = "Plastic card"; });
  const cat = src.nfc.catalogueOf(doc);
  const sel = { form: "pvc-card", chip: "ntag213", sides: "single", qty: 50, extras: [], stripeData: "", designBy: "self", delivery: "pickup" };
  assert.equal(src.nfc.quote(sel, cat).total, 5500 * 50);
  assert.equal(src.nfc.quote(sel).total, 6000 * 50, "the seed is untouched");
  const order = {
    ref: "NFC-261113-2345", createdAt: "2026-11-13T00:00:00Z", selection: sel, catalogue: cat,
    actions: [{ id: "website", value: "https://example.com" }],
    customer: { name: "Ada Obi", business: "", phone: "08031234567", email: "", city: "Ibadan", notes: "" },
  };
  assert.match(src.nfc.whatsappCaption(order), /Total: NGN 275,000/);
  assert.match(src.nfc.whatsappCaption(order), /50 x Plastic card/);
  assert.deepEqual(src.nfc.validateOrder(order), []);
});

test("the page refuses a live NFC copy whose prices break the rules", () => {
  assert.deepEqual(src.nfc.pricingProblems(src.nfc.NFC), []);
  assert.ok(src.nfc.pricingProblems(edit(src.nfc.NFC, (d) => { d.pricing.breaks.keyfob[2].unit = 1e6; })).length > 0);
});
