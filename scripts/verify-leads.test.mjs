#!/usr/bin/env node
/**
 * Gate tests for scripts/verify-leads.mjs. Starts from the real repo, breaks
 * one thing per case, and asserts the checker names it.
 *
 * Deterministic, offline.  node scripts/verify-leads.test.mjs
 */

import process from "node:process";

import { FLOWS, checkTiers, configTiers, loadInputs, verify } from "./verify-leads.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const real = await loadInputs(ROOT);

/** A copy of the inputs with some files replaced. */
function withFiles(patch) {
  return { ...real, read: (f) => (f in patch ? patch[f] : real.read(f)), files: [...new Set([...real.files, ...Object.keys(patch)])] };
}
const editFile = (file, from, to) => {
  const src = real.read(file);
  if (!src.includes(from)) throw new Error(`test setup: "${from}" not in ${file}`);
  return withFiles({ [file]: src.replaceAll(from, to) });
};
const editSchema = (fn) => {
  const schema = JSON.parse(real.schemaText);
  fn(schema);
  const text = JSON.stringify(schema, null, 2) + "\n";
  return { ...real, schemaText: text, apiSchemaText: text };
};
const editContract = (patch) => ({ ...real, contract: { ...real.contract, ...patch } });

const cases = [
  ["baseline passes", () => verify(real), 0],
  ["every flow file is read", () => (Object.keys(FLOWS).every((f) => real.read(f) !== undefined) ? [] : ["missing"]), 0],

  // flows
  [
    "a kit order button links straight to WhatsApp",
    () => verify(withFiles({ "components/kits/KitGrid.tsx": real.read("components/kits/KitGrid.tsx") + "\nconst x = whatsappLink(\"order\");\n" })),
    /KitGrid.tsx: opens WhatsApp directly/,
  ],
  [
    "the bootcamp page loses its apply button",
    () => verify(editFile("app/bootcamp/page.tsx", 'kind="bootcamp_application"', 'kind="kit_order"')),
    /bootcamp\/page.tsx: no <LeadButton kind="bootcamp_application">/,
  ],
  [
    "a new page adds an untracked WhatsApp order button",
    () => verify(withFiles({ "components/products/BuyNow.tsx": 'import { whatsappLink } from "@/lib/contact";\nexport const href = whatsappLink("I want to buy");\n' })),
    /BuyNow.tsx: calls whatsappLink\(\) outside the allowlist/,
  ],
  ["a hard-coded wa.me link in a flow", () => verify(editFile("app/schools/page.tsx", "<main", '<a href="https://wa.me/234"></a><main')), /schools\/page.tsx: opens WhatsApp directly/],
  ["the header's plain chat is allowed", () => verify(withFiles({ "components/Header.tsx": "whatsappLink()" })), 0],

  // contract
  ["API copy differs", () => verify({ ...real, apiSchemaText: real.schemaText.replace('"maxLength": 120', '"maxLength": 121') }), /differs from contracts\/leads/],
  ["API copy missing", () => verify({ ...real, apiSchemaText: undefined }), /missing; copy/],
  ["a kind added to the schema only", () => verify(editSchema((s) => s.properties.kind.enum.push("pizza_order"))), /kinds: schema has/],
  ["a details field added to the schema only", () => verify(editSchema((s) => (s.definitions.school_proposal.properties.budget = { title: "Budget", type: "integer" }))), /school_proposal: schema fields/],
  ["a field made required in the schema only", () => verify(editSchema((s) => s.definitions.kit_order.required.push("location"))), /kit_order.location: required is false here, true in the schema/],
  ["a label drifts", () => verify(editSchema((s) => (s.definitions.school_proposal.properties.role.title = "Job title"))), /school_proposal.role: label "Your role" is "Job title"/],
  ["an option added to the schema only", () => verify(editSchema((s) => s.definitions.cctv_quote.properties.track.enum.push("repairs"))), /cctv_quote.track: options/],
  ["an option label drifts", () => verify(editSchema((s) => (s.definitions.school_proposal.properties.wants["x-enumLabels"].both = "All of it"))), /wants=both: label/],
  ["message required for a new kind in the schema only", () => verify(editSchema((s) => (s.allOf[0].then.required = ["message"]))), /message required for/],
  ["a common field dropped from the site", () => verify(editContract({ LEAD_COMMON_FIELDS: { name: real.contract.LEAD_COMMON_FIELDS.name, phone: real.contract.LEAD_COMMON_FIELDS.phone, message: real.contract.LEAD_COMMON_FIELDS.message } })), /common fields:/],
  ["a service page with no option", () => verify({ ...real, siteSrc: real.siteSrc.replace('"networking",', '"networking",\n  "plumbing",') }), /service_enquiry.service: schema/],
  ["projects pinned to a fixed list in the schema", () => verify(editSchema((s) => (s.definitions.project_enquiry.properties.project.enum = ["hydroponics"]))), /project_enquiry.project: the schema lists fixed projects/],
  ["a site project the slug pattern would refuse", () => verify({ ...real, siteSrc: real.siteSrc.replace('"hydroponics",', '"hydroponics",\n  "Water_Meter",') }), /site project "Water_Meter" does not match/],
  ["the dialog's phone check drifts", () => verify({ ...real, dialogSrc: real.dialogSrc.replace("{6,30}", "{6,40}") }), /PHONE .* differs/],
  ["the reference format drifts", () => verify({ ...real, leadModelSrc: real.leadModelSrc.replace("\\d{6}", "\\d{8}") }), /reference format/],
  ["the WhatsApp text drops the reference", () => verify(editContract({ leadWhatsappText: () => "Hello" })), /reference is not in the message/],

  // prices
  ["tiers parsed from config", () => (configTiers(real.configSrc).length === 2 ? [] : ["not parsed"]), 0],
  ["a discount tier changed on one side", () => checkTiers(real.kits.DISCOUNT_TIERS, real.configSrc.replace("'rate' => 0.05", "'rate' => 0.06")), /discount tiers differ/],
  ["tiers missing from config", () => checkTiers(real.kits.DISCOUNT_TIERS, "<?php return [];"), /no kit_discount_tiers/],
];

let failed = 0;
for (const [name, run, expect] of cases) {
  let problems;
  try {
    problems = run();
  } catch (error) {
    problems = [`threw: ${error.message}`];
  }
  const ok = expect === 0 ? problems.length === 0 : problems.some((p) => expect.test(p));
  if (!ok) {
    failed += 1;
    console.error(`FAIL ${name}\n     got: ${problems.join(" | ") || "(no problems)"}`);
  }
}
if (failed > 0) {
  console.error(`verify-leads.test: ${failed} of ${cases.length} failed`);
  process.exit(1);
}
console.log(`verify-leads.test: ${cases.length} cases passed`);
