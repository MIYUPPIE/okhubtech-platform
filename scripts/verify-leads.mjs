#!/usr/bin/env node
/**
 * Gate: every order and enquiry on the site is recorded in the PHP backend
 * before the visitor goes to WhatsApp, and the site and the API agree on
 * what a lead is.
 *
 *  1. FLOWS. Each order / apply / quote / "talk about a project" flow opens
 *     LeadButton (components/leads/) for its kind. None of them may link
 *     straight to WhatsApp, and no other file may call whatsappLink() unless
 *     it is a plain "talk to us" channel on the allowlist below. A new
 *     untracked enquiry button fails the build.
 *
 *  2. CONTRACT. contracts/leads/lead.schema.json is the source of truth.
 *     The API's copy must be byte-identical (Laravel generates its rules from
 *     it). lib/leads-contract.ts must match it field for field: kinds, labels,
 *     required flags, options and their labels. The service
 *     options must be exactly the site's /services pages; projects are a
 *     slug pattern (the API checks the slug is published). The
 *     dialog's phone pattern and the reference format match the API's.
 *
 *  3. PRICES. The school discount tiers in services/api/config/okhub.php
 *     equal DISCOUNT_TIERS in lib/kits.ts, so the total the API stores is the
 *     total the site advertises.
 *
 * Deterministic, offline. Node 22.6+ (type stripping).  node scripts/verify-leads.mjs
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

export const SCHEMA_PATH = "contracts/leads/lead.schema.json";
export const API_SCHEMA_PATH = "services/api/resources/contracts/leads/lead.schema.json";

/** Every order or enquiry flow, and the kind(s) of lead it must open. */
export const FLOWS = {
  "components/kits/KitGrid.tsx": ["kit_order"],
  "app/kits/page.tsx": ["kit_order"],
  "app/bootcamp/page.tsx": ["bootcamp_application"],
  "app/schools/page.tsx": ["school_proposal"],
  "app/services/cctv-surveillance/page.tsx": ["cctv_quote"],
  "components/services/SecurityLive.tsx": ["cctv_quote"],
  "components/home/HomePage.tsx": ["cctv_quote"],
  "components/services/PracticeView.tsx": ["service_enquiry"],
  "components/services/LegacyServicePage.tsx": ["service_enquiry"],
  "app/services/page.tsx": ["service_enquiry"],
  "components/portfolio/CaseStudy.tsx": ["project_enquiry"],
};

/**
 * Files that may still open WhatsApp directly: "talk to us" channels, not
 * orders. Anything else that calls whatsappLink() is an untracked enquiry.
 */
export const DIRECT_WHATSAPP_ALLOWED = {
  "components/Header.tsx": "the menu's plain WhatsApp chat",
  "components/FloatingContact.tsx": "the floating chat button",
  "components/contact/ChannelGrid.tsx": "the contact page's channels",
  "app/[page]/page.tsx": "the contact page's channels",
  "app/page.tsx": "the home hero and closing 'WhatsApp us' chat",
  "components/leads/LeadDialog.tsx": "the link after the form",
};

/** Folders with their own flows and their own gates. */
const SKIP_DIRS = ["app/efc", "components/efc", "app/nfc", "components/nfc", "app/admin", "components/admin", "app/api"].map((d) =>
  d.split("/").join(sep),
);

const DIRECT = /\bwhatsappLink\(|wa\.me\/|WHATSAPP_NUMBER/;

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(tsx?|jsx?)$/.test(name)) out.push(path);
  }
  return out;
}

/** @param {(path: string) => string | undefined} read  source of a repo file, undefined if missing */
export function checkFlows(read, files) {
  const problems = [];
  for (const [file, kinds] of Object.entries(FLOWS)) {
    const src = read(file);
    if (src === undefined) {
      problems.push(`${file}: missing (update FLOWS in scripts/verify-leads.mjs if it moved)`);
      continue;
    }
    if (DIRECT.test(src)) problems.push(`${file}: opens WhatsApp directly for an order or enquiry; use <LeadButton> so it is recorded first`);
    for (const kind of kinds) {
      if (!new RegExp(`<LeadButton[^>]*\\bkind="${kind}"`).test(src)) problems.push(`${file}: no <LeadButton kind="${kind}">`);
    }
  }
  for (const file of files) {
    if (file in FLOWS || file in DIRECT_WHATSAPP_ALLOWED || SKIP_DIRS.some((d) => file.startsWith(d + sep))) continue;
    const src = read(file) ?? "";
    if (/\bwhatsappLink\(/.test(src)) {
      problems.push(`${file}: calls whatsappLink() outside the allowlist; an order or enquiry must go through <LeadButton>, a plain chat link must be added to DIRECT_WHATSAPP_ALLOWED with a reason`);
    }
  }
  return problems;
}

const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a, b) => sameList([...a].sort(), [...b].sort());

/** Lists like `export const SERVICE_SLUGS = [ "a", "b" ] as const;` from lib/site.ts. */
export function siteList(siteSrc, name) {
  const body = siteSrc.match(new RegExp(`${name} = \\[([\\s\\S]*?)\\]`))?.[1] ?? "";
  return [...body.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

/**
 * @param {{ schemaText: string, apiSchemaText: string | undefined, contract: any, siteSrc: string, dialogSrc: string, leadModelSrc: string }} input
 */
export function checkContract({ schemaText, apiSchemaText, contract, siteSrc, dialogSrc, leadModelSrc }) {
  const problems = [];
  const schema = JSON.parse(schemaText);

  if (apiSchemaText === undefined) problems.push(`${API_SCHEMA_PATH}: missing; copy ${SCHEMA_PATH} there`);
  else if (apiSchemaText !== schemaText) problems.push(`${API_SCHEMA_PATH}: differs from ${SCHEMA_PATH}; copy it over (the API builds its rules from its copy)`);

  // kinds
  const kindNode = schema.properties.kind;
  if (!sameList(kindNode.enum, [...contract.LEAD_KINDS])) problems.push(`kinds: schema has ${kindNode.enum.join(", ")}, lib/leads-contract.ts has ${contract.LEAD_KINDS.join(", ")}`);
  for (const k of kindNode.enum) {
    if (kindNode["x-enumLabels"]?.[k] !== contract.KIND_LABELS[k]) problems.push(`kind ${k}: label "${contract.KIND_LABELS[k]}" is "${kindNode["x-enumLabels"]?.[k]}" in the schema`);
  }

  // common fields
  const systemFields = new Set(["kind", "source_page", "website", "details"]);
  const common = Object.keys(schema.properties).filter((f) => !systemFields.has(f));
  if (!sameSet(common, Object.keys(contract.LEAD_COMMON_FIELDS))) {
    problems.push(`common fields: schema has ${common.join(", ")}, LEAD_COMMON_FIELDS has ${Object.keys(contract.LEAD_COMMON_FIELDS).join(", ")}`);
  }
  for (const [f, spec] of Object.entries(contract.LEAD_COMMON_FIELDS)) {
    const node = schema.properties[f];
    if (node === undefined) continue;
    if (node.title !== spec.label) problems.push(`${f}: label "${spec.label}" is "${node.title}" in the schema`);
    if (schema.required.includes(f) !== spec.required) problems.push(`${f}: required is ${spec.required} here, ${schema.required.includes(f)} in the schema`);
  }

  // per kind
  const messageRequired = [];
  for (const kind of kindNode.enum) {
    const branch = schema.allOf.find((b) => b.if?.properties?.kind?.const === kind);
    const def = schema.definitions[kind];
    if (branch === undefined || def === undefined) {
      problems.push(`${kind}: no allOf branch or definition in the schema`);
      continue;
    }
    if (branch.then.properties?.details?.$ref !== `#/definitions/${kind}`) problems.push(`${kind}: allOf branch does not point at #/definitions/${kind}`);
    if ((branch.then.required ?? []).includes("message")) messageRequired.push(kind);

    const fields = contract.LEAD_DETAIL_FIELDS[kind] ?? {};
    if (!sameSet(Object.keys(def.properties), Object.keys(fields))) {
      problems.push(`${kind}: schema fields ${Object.keys(def.properties).join(", ")}; lib/leads-contract.ts fields ${Object.keys(fields).join(", ")}`);
    }
    for (const [f, node] of Object.entries(def.properties)) {
      const spec = fields[f];
      if (spec === undefined) continue;
      if (node.title !== spec.label) problems.push(`${kind}.${f}: label "${spec.label}" is "${node.title}" in the schema`);
      if ((def.required ?? []).includes(f) !== spec.required) problems.push(`${kind}.${f}: required is ${spec.required} here, ${(def.required ?? []).includes(f)} in the schema`);
      if (node["x-enumLabels"] !== undefined) {
        const options = contract.LEAD_OPTIONS[f];
        if (options === undefined) problems.push(`${kind}.${f}: LEAD_OPTIONS has no "${f}"`);
        else {
          if (!sameList(Object.keys(options), node.enum)) problems.push(`${kind}.${f}: options ${Object.keys(options).join(", ")}; schema ${node.enum.join(", ")}`);
          for (const v of node.enum) {
            if (options[v] !== node["x-enumLabels"][v]) problems.push(`${kind}.${f}=${v}: label "${options[v]}" is "${node["x-enumLabels"][v]}" in the schema`);
          }
        }
      }
    }
  }
  if (!sameSet(messageRequired, [...contract.MESSAGE_REQUIRED])) problems.push(`message required for ${messageRequired.join(", ")} in the schema, ${contract.MESSAGE_REQUIRED.join(", ")} in MESSAGE_REQUIRED`);
  for (const f of Object.keys(contract.LEAD_OPTIONS)) {
    if (!kindNode.enum.some((k) => schema.definitions[k]?.properties?.[f]?.["x-enumLabels"] !== undefined)) problems.push(`LEAD_OPTIONS.${f}: no field with labelled options in the schema`);
  }

  // the site's pages
  const services = schema.definitions.service_enquiry?.properties?.service?.enum ?? [];
  const sitePages = ["general", ...siteList(siteSrc, "SERVICE_SLUGS")];
  if (!sameSet(services, sitePages)) problems.push(`service_enquiry.service: schema ${services.join(", ")}; site pages general, ${siteList(siteSrc, "SERVICE_SLUGS").join(", ")}`);
  // Projects are created in the admin, so the schema must not pin a list:
  // the API checks the slug against the published portfolio instead.
  const project = schema.definitions.project_enquiry?.properties?.project ?? {};
  if (project.enum !== undefined) problems.push("project_enquiry.project: the schema lists fixed projects; projects added in the admin would be refused. Use the slug pattern, the API checks it is published");
  for (const s of siteList(siteSrc, "PORTFOLIO_SLUGS")) {
    if (!new RegExp(project.pattern ?? "(?!)").test(s)) problems.push(`project_enquiry.project: site project "${s}" does not match the schema pattern ${project.pattern}`);
  }

  // patterns the browser checks before the server does
  const phone = dialogSrc.match(/const PHONE = \/(.+)\/;/)?.[1];
  if (phone !== schema.properties.phone.pattern) problems.push(`components/leads/LeadDialog.tsx PHONE /${phone}/ differs from the schema's phone pattern ${schema.properties.phone.pattern}`);
  const modelRef = leadModelSrc.match(/REF_PATTERN = '\/(.+)\/';/)?.[1];
  if (modelRef !== contract.LEAD_REF.source) problems.push(`reference format: lib/leads-contract.ts /${contract.LEAD_REF.source}/, app/Models/Lead.php /${modelRef}/`);

  // the WhatsApp text carries the reference
  const text = contract.leadWhatsappText("kit_order", { name: "A", phone: "0803", details: { items: [{ slug: "x", qty: 2 }] } }, "OKH-261223-K4F9");
  if (!text.includes("OKH-261223-K4F9")) problems.push("leadWhatsappText(): the reference is not in the message");

  return problems;
}

/** `['min_qty' => 10, 'rate' => 0.1]` entries of kit_discount_tiers, in order. */
export function configTiers(configSrc) {
  const block = configSrc.match(/'kit_discount_tiers' => \[([\s\S]*?)\n {4}\],/)?.[1] ?? "";
  return [...block.matchAll(/'min_qty' => (\d+), 'rate' => ([\d.]+)/g)].map((m) => ({ minQty: Number(m[1]), rate: Number(m[2]) }));
}

export function checkTiers(siteTiers, configSrc) {
  const api = configTiers(configSrc);
  const site = siteTiers.map((t) => ({ minQty: t.minQty, rate: t.rate }));
  if (api.length === 0) return ["services/api/config/okhub.php: no kit_discount_tiers found"];
  return sameList(api, site)
    ? []
    : [`discount tiers differ: lib/kits.ts ${JSON.stringify(site)}, services/api/config/okhub.php ${JSON.stringify(api)}`];
}

export function readRepo(root) {
  return (file) => {
    const path = join(root, file);
    return existsSync(path) ? readFileSync(path, "utf8") : undefined;
  };
}

export async function loadInputs(root) {
  const read = readRepo(root);
  return {
    read,
    files: ["app", "components"].flatMap((d) => walk(join(root, d))).map((p) => relative(root, p)),
    contract: await import(pathToFileURL(join(root, "lib/leads-contract.ts")).href),
    kits: await import(pathToFileURL(join(root, "lib/kits.ts")).href),
    schemaText: read(SCHEMA_PATH),
    apiSchemaText: read(API_SCHEMA_PATH),
    siteSrc: read("lib/site.ts"),
    dialogSrc: read("components/leads/LeadDialog.tsx"),
    leadModelSrc: read("services/api/app/Models/Lead.php") ?? "",
    configSrc: read("services/api/config/okhub.php") ?? "",
  };
}

export function verify(i) {
  return [
    ...checkFlows(i.read, i.files),
    ...checkContract(i),
    ...checkTiers(i.kits.DISCOUNT_TIERS, i.configSrc),
  ];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = verify(await loadInputs(ROOT));
  if (problems.length > 0) {
    console.error(`verify-leads: ${problems.length} problem(s)`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`verify-leads: ${Object.keys(FLOWS).length} order and enquiry flows go through LeadButton; contract, API copy and discount tiers agree`);
}
