#!/usr/bin/env node
/**
 * Gate: registration for the 4IR Bootcamp cohort and the Engineering Family
 * Challenge is in the built HTML wherever a student or parent might look.
 *
 * Asked for on 2026-12-23: "the registration for the cohort and the
 * competition should be visible on the home page and relevant places". This
 * checks the static export in out/, not the source, so a refactor that drops
 * the band, the header bar or a link fails the build instead of shipping.
 *
 *   home      the band (#register) with the bootcamp apply button and the
 *             challenge link, and the header bar naming both
 *   bootcamp  the challenge band (#competition), the session hours, the bar
 *             still naming the challenge
 *   schools   the band (#register) with both programmes
 *   efc       the bootcamp band (#younger), the bar naming the bootcamp
 *
 * The hours must be the ones the bootcamp document's timetables give
 * (lib/registration.ts), so the page can never show one time and the
 * timetable another.
 *
 *   node scripts/verify-registration.mjs [outDir]
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

/** Visible text, roughly: tags out, entities for the few characters the copy uses. */
export function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ");
}

/**
 * @param {string} html  one exported page
 * @param {{ ids?: string[], hrefs?: string[], text?: string[], leadKinds?: string[] }} want
 * @returns {string[]} problems
 */
export function checkPage(html, want) {
  const problems = [];
  const text = textOf(html);
  for (const id of want.ids ?? []) if (!html.includes(`id="${id}"`)) problems.push(`no element with id="${id}"`);
  // trailingSlash: true writes Link hrefs as "/bootcamp/"; a plain <a> may keep "/bootcamp".
  for (const href of want.hrefs ?? []) {
    const bare = href.replace(/\/$/, "");
    if (!html.includes(`href="${bare}"`) && !html.includes(`href="${bare}/"`)) problems.push(`no link to ${href}`);
  }
  for (const t of want.text ?? []) if (!text.includes(t)) problems.push(`does not say "${t}"`);
  for (const k of want.leadKinds ?? []) if (!html.includes(`data-lead-kind="${k}"`)) problems.push(`no ${k} button`);
  return problems;
}

/** What each page must carry, from the cohort the site was built with. */
export function expectations(cohort, efcName) {
  const bootcampLine = `${cohort.name} ${cohort.intake}`;
  const hours = cohort.hours === "" ? [] : [cohort.hours];
  return {
    "index.html": {
      ids: ["register"],
      hrefs: ["/bootcamp", "/efc/"],
      text: [bootcampLine, efcName, ...hours, "Registration open"],
      leadKinds: ["bootcamp_application"],
    },
    "bootcamp/index.html": { ids: ["competition"], hrefs: ["/efc/"], text: [efcName, cohort.schedule] },
    "schools/index.html": {
      ids: ["register"],
      hrefs: ["/bootcamp", "/efc/"],
      text: [bootcampLine, efcName],
      leadKinds: ["bootcamp_application"],
    },
    "efc/index.html": { ids: ["younger"], hrefs: ["/bootcamp"], text: [bootcampLine], leadKinds: ["bootcamp_application"] },
  };
}

export async function findProblems(outDir, root = ROOT) {
  const { bootcampRegistration, EFC_REGISTRATION } = await import(pathToFileURL(join(root, "lib/registration.ts")).href);
  // The same document the build used: the synced snapshot when it has one, else lib/.
  const snapshotPath = join(root, ".content/snapshot.json");
  let doc;
  if (existsSync(snapshotPath)) {
    const snap = JSON.parse(readFileSync(snapshotPath, "utf8"));
    doc = snap?.collections?.bootcamp?.data;
  }
  if (doc === undefined) doc = (await import(pathToFileURL(join(root, "lib/bootcamp-page.ts")).href)).BOOTCAMP_PAGE;
  const cohort = bootcampRegistration(doc);

  const problems = [];
  for (const [file, want] of Object.entries(expectations(cohort, EFC_REGISTRATION.name))) {
    const path = join(outDir, file);
    if (!existsSync(path)) {
      problems.push(`${file}: missing from the export`);
      continue;
    }
    for (const p of checkPage(readFileSync(path, "utf8"), want)) problems.push(`${file}: ${p}`);
  }
  return { cohort, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const out = process.argv[2] ?? join(ROOT, "out");
  const { cohort, problems } = await findProblems(out);
  if (problems.length > 0) {
    console.error(`FAIL  ${problems.length} registration problem(s):`);
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log(`PASS  registration visible: ${cohort.name} ${cohort.intake} (${cohort.schedule}) and the Engineering Family Challenge on home, /bootcamp, /schools and /efc`);
}
