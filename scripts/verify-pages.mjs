#!/usr/bin/env node
/**
 * Gate: the six older service pages, /about, /contact and the site's contact
 * details say nothing the site cannot stand behind, and every link opens.
 *
 * Three content collections the admin edits, checked here on lib/*.ts, by
 * scripts/content/sync-content.mjs on whatever the PHP API sends before the
 * build uses it, and (the FORBIDDEN lists, copied into the contract by
 * scripts/content/build-contract.mjs) on every admin save:
 *
 *   services  lib/service-pages.ts  checkServicePages
 *   pages     lib/pages.ts          checkCompanyPages
 *   site      lib/contact.ts        checkSiteContact
 *
 * What it refuses, and why:
 *  - "500+" figures and impact claims ("awards", "learners trained"): the
 *    home page shipped those with nothing on file behind them
 *    (UNSOURCED_TEXT in scripts/verify-home.mjs).
 *  - A typed email address or phone number in page copy: contact details
 *    live in one place (lib/contact.ts, the "site" document) and copy names
 *    them with {email} and {phone}; a typed copy drifts the day the number
 *    changes (scripts/verify-contact.mjs).
 *  - An unknown {token}, a link token outside a link, and links to pages or
 *    files the site does not have.
 *  - Contact details whose display number is not the dialled number, or that
 *    bring back a retired number or the okhub.tech domain OKHub never owned.
 *
 * Deterministic, offline.  node scripts/verify-pages.mjs
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { UNSOURCED_TEXT } from "./verify-home.mjs";
import { knownRoutes } from "./verify-lab.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

/** Copy rules for the "services" and "pages" collections. */
export const FORBIDDEN = [
  ...UNSOURCED_TEXT,
  { re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, why: "a typed email address (write {email})" },
  { re: /\+?234\d{6,}|\b0[789]\d{9}\b/, why: "a typed phone number (write {phone})" },
];

/** Values that must never come back as a contact detail ("site" collection). */
export const SITE_FORBIDDEN = [
  { re: /okhub\.tech\b/i, why: "the okhub.tech domain, which OKHub does not own" },
  { re: /\+?234[\s-]?808[\s-]?113[\s-]?0222/, why: "the retired second phone number" },
];

/** Every string in a value, with its path, e.g. ["contact.channels[2].meta", "..."]. */
function strings(value, path = "") {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  }
  return [];
}

const pathOf = (href) => href.split("#")[0].replace(/(.)\/$/, "$1");

function claims(path, value, rules) {
  const out = [];
  for (const { re, why } of rules) {
    const m = value.match(re);
    if (m) out.push(`${path}: ${why} ("${m[0]}")`);
  }
  return out;
}

function dupes(problems, label, values) {
  const seen = new Set();
  for (const v of values) {
    if (seen.has(v)) problems.push(`${label}: "${v}" appears twice`);
    seen.add(v);
  }
}

const INLINE_LINK = /\[([^\]]+)\]\(([^)\s]*)\)/g;

/**
 * The "services" collection.
 * @param {readonly import("../lib/service-pages").ServicePage[]} items
 * @param {{ routes: Set<string>, slugs: readonly string[] }} ctx slugs: the pages the site has a route for
 * @returns {string[]}
 */
export function checkServicePages(items, { routes, slugs }) {
  const problems = [];
  if (!Array.isArray(items) || items.length === 0) return ["no service pages"];
  dupes(problems, "slug", items.map((p) => p.slug));
  const have = new Set(items.map((p) => p.slug));
  for (const slug of slugs) if (!have.has(slug)) problems.push(`${slug}: missing; every service page needs its copy`);
  for (const page of items) {
    const say = (p) => problems.push(`${page.slug}: ${p}`);
    if (!slugs.includes(page.slug)) say("is not one of the service pages the site has a route for");
    if (!routes.has(`/services/${page.slug}`)) say(`/services/${page.slug} is not a page on the site`);
    for (const [path, value] of strings(page)) {
      for (const p of claims(path, value, FORBIDDEN)) say(p);
    }
    dupes(problems, `${page.slug}.offers`, page.offers ?? []);
    dupes(problems, `${page.slug}.notes`, (page.notes ?? []).map((n) => n.title));
    for (const [i, note] of (page.notes ?? []).entries()) {
      for (const [, label, href] of note.body.matchAll(INLINE_LINK)) {
        if (!href.startsWith("/")) say(`notes[${i}]: [${label}](${href}) must link to a page on this site`);
        else if (!routes.has(pathOf(href))) say(`notes[${i}]: ${href} is not a page on the site`);
      }
    }
  }
  return problems;
}

/**
 * The "pages" document (/about and /contact).
 * @param {import("../lib/pages").CompanyPages} doc
 * @param {{ routes: Set<string>, tokens: readonly string[], linkTokens: readonly string[], fileExists: (p: string) => boolean }} ctx
 * @returns {string[]}
 */
export function checkCompanyPages(doc, { routes, tokens, linkTokens, fileExists }) {
  const problems = [];
  const known = new Set(tokens);
  const links = new Set(linkTokens);
  for (const [path, value] of strings(doc)) {
    problems.push(...claims(path, value, FORBIDDEN));
    const isHref = path.endsWith(".href");
    for (const [, name] of value.matchAll(/\{([^{}]*)\}/g)) {
      if (!known.has(name)) {
        problems.push(`${path}: {${name}} is not a known value; use one of ${[...known].map((t) => `{${t}}`).join(", ")}`);
      } else if (links.has(name) && !isHref) {
        problems.push(`${path}: {${name}} is a link; put it in a link field`);
      }
    }
    if (isHref) {
      const token = value.match(/^\{([a-zA-Z]+)\}$/)?.[1];
      if (token !== undefined) {
        if (!links.has(token)) problems.push(`${path}: {${token}} is not a link; use one of ${[...links].map((t) => `{${t}}`).join(", ")}`);
      } else if (!value.startsWith("/")) {
        problems.push(`${path}: ${value} must be a page on this site or a contact link token`);
      } else if (!routes.has(pathOf(value)) && !(/\.[a-z0-9]+$/i.test(value) && fileExists(value))) {
        problems.push(`${path}: ${value} is not a page or a file on the site`);
      }
    }
  }
  if (doc.about?.photo?.src && !fileExists(doc.about.photo.src)) problems.push(`about.photo.src: ${doc.about.photo.src} is not a file under public/`);

  for (const key of ["about", "contact"]) {
    const page = doc[key] ?? {};
    dupes(problems, `${key}.highlights`, (page.highlights ?? []).map((h) => h.label));
    dupes(problems, `${key}.sections`, (page.sections ?? []).map((s) => s.title));
    dupes(problems, `${key}.resources`, (page.resources ?? []).map((r) => r.label));
    if (page.cta?.href && page.cta.href === page.secondaryCta?.href) problems.push(`${key}: both buttons open the same link`);
  }
  const story = doc.about?.story ?? {};
  dupes(problems, "about.story.statements", (story.statements ?? []).map((s) => s.heading));
  dupes(problems, "about.story.signals", (story.signals ?? []).map((s) => s.title));
  dupes(problems, "contact.channels", (doc.contact?.channels ?? []).map((c) => c.kind));
  dupes(problems, "contact.channels", (doc.contact?.channels ?? []).map((c) => c.title));
  dupes(problems, "contact.form.options", (doc.contact?.form?.options ?? []).map((o) => o.value));
  dupes(problems, "contact.form.options", (doc.contact?.form?.options ?? []).map((o) => o.label));
  return problems;
}

/**
 * The "site" document (the contact details lib/contact.ts applies at build).
 * @param {import("../lib/contact").SiteContact} doc
 * @returns {string[]}
 */
export function checkSiteContact(doc) {
  const problems = [];
  for (const [path, value] of strings(doc)) problems.push(...claims(path, value, SITE_FORBIDDEN));
  const digits = (s) => String(s ?? "").replace(/\D/g, "");
  if (digits(doc.phoneDisplay) !== digits(doc.phoneE164)) {
    problems.push(`phoneDisplay: "${doc.phoneDisplay}" is not the same number as phoneE164 "${doc.phoneE164}"`);
  }
  if (doc.phoneDisplay?.startsWith("+") !== doc.phoneE164?.startsWith("+")) {
    problems.push("phoneDisplay: show the number with its country code, as dialled");
  }
  return problems;
}

/** Context for the gates from a repository checkout. */
export async function contextFor(root = ROOT) {
  const { PAGE_TOKENS, LINK_TOKENS } = await import(pathToFileURL(join(root, "lib/pages.ts")).href);
  const { SERVICE_PAGES } = await import(pathToFileURL(join(root, "lib/service-pages.ts")).href);
  return {
    routes: knownRoutes(root),
    slugs: SERVICE_PAGES.map((p) => p.slug),
    tokens: Object.keys(PAGE_TOKENS),
    linkTokens: LINK_TOKENS,
    fileExists: (p) => existsSync(join(root, "public", p)),
  };
}

export async function findProblems(root = ROOT) {
  const ctx = await contextFor(root);
  const { SERVICE_PAGES } = await import(pathToFileURL(join(root, "lib/service-pages.ts")).href);
  const { PAGES } = await import(pathToFileURL(join(root, "lib/pages.ts")).href);
  const { CONTACT_DEFAULTS } = await import(pathToFileURL(join(root, "lib/contact.ts")).href);
  return [
    ...checkServicePages(SERVICE_PAGES, ctx).map((p) => `lib/service-pages.ts: ${p}`),
    ...checkCompanyPages(PAGES, ctx).map((p) => `lib/pages.ts: ${p}`),
    ...checkSiteContact(CONTACT_DEFAULTS).map((p) => `lib/contact.ts: ${p}`),
  ];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = await findProblems();
  if (problems.length === 0) {
    console.log("PASS  service pages, /about, /contact and contact details: no unsourced claims, every link opens");
    process.exit(0);
  }
  console.error(`FAIL  ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
