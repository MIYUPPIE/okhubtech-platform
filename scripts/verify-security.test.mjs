#!/usr/bin/env node
/**
 * Gate tests for scripts/verify-security.mjs. Starts from the real
 * lib/security.ts, mutates one thing per case, and asserts the checker
 * catches it. Wiring cases run against a copied fixture tree.
 *
 * Deterministic, offline.  node scripts/verify-security.test.mjs
 */

import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

import { knownRoutes } from "./verify-lab.mjs";
import { checkSecurity, checkWiring, loadSecurity } from "./verify-security.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const real = await loadSecurity(ROOT);
const routes = knownRoutes(ROOT);
const base = () => structuredClone({ ...real });
const run = (data) => checkSecurity(data, routes);

const withTrack = (id, patch) => {
  const d = base();
  d.SECURITY_TRACKS = d.SECURITY_TRACKS.map((t) => (t.id === id ? { ...t, ...patch } : t));
  return d;
};
const withCourse = (slug, patch) => {
  const d = base();
  d.COURSES = d.COURSES.map((c) => (c.slug === slug ? { ...c, ...patch } : c));
  return d;
};
const with_ = (key, value) => ({ ...base(), [key]: value });

/** Copies the files checkWiring reads into a temp tree, applies one edit, and checks it. */
function wiring(edit) {
  const dir = mkdtempSync(join(tmpdir(), "verify-security-"));
  try {
    for (const p of ["app/services/cctv-surveillance/page.tsx", "app/services/page.tsx", "components/ServicesSection.tsx", "lib/site.ts"]) {
      cpSync(join(ROOT, p), join(dir, p), { recursive: true });
    }
    if (edit) {
      const [p, from, to] = edit;
      const src = readFileSync(join(dir, p), "utf8");
      if (!src.includes(from)) return [`fixture edit did not apply: ${from}`];
      writeFileSync(join(dir, p), src.replace(from, to));
    }
    return checkWiring(dir, real.SERVICE_TITLE);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const cases = [
  ["baseline passes", () => run(base()), 0],
  ["baseline wiring passes", () => wiring(null), 0],

  // prices
  ["naira sign", () => run(withTrack("purchase", { summary: "Cameras from ₦45,000." })), /a price/],
  ["naira word", () => run(withTrack("training", { summary: "Fee: 50000 naira per head." })), /a price/],
  ["k shorthand", () => run(withTrack("training", { points: ["one camera", "two door", "Course fee 150k"] })), /a price/],
  ["dollar", () => run(withTrack("purchase", { summary: "Cameras from $40." })), /a price/],
  ["thousands separator", () => run(withTrack("installation", { summary: "Installs from 250,000 per camera." })), /a price/],

  // claims not on file
  ["brand name", () => run(withTrack("purchase", { summary: "We stock Hikvision cameras." })), /a brand name/],
  ["access brand", () => run(withCourse("installer", { title: "ZKTeco installer course" })), /a brand name/],
  ["dealer claim", () => run(withTrack("purchase", { tagline: "Authorised dealer for top brands." })), /a dealer claim/],
  ["partner claim", () => run(withTrack("purchase", { tagline: "Official partner pricing." })), /a dealer claim/],
  ["certificate", () => run(withCourse("installer", { outcome: "Leaves with a certificate." })), /a certification claim/],
  ["certified", () => run(withTrack("installation", { tagline: "Certified installers." })), /a certification claim/],
  ["warranty", () => run(withTrack("installation", { summary: "2-year warranty on every install." })), /warranty/],
  ["guarantee", () => run(withTrack("installation", { summary: "Guaranteed uptime." })), /guarantee/],
  ["email literal", () => run(withTrack("training", { enquiry: "CCTV: write to someone@example.com" })), /email address/],
  ["phone literal", () => run(withTrack("training", { enquiry: "CCTV: call 08012345678" })), /phone number/],

  // the offer is complete
  ["track dropped", () => run(with_("SECURITY_TRACKS", real.SECURITY_TRACKS.filter((t) => t.id !== "purchase"))), /missing the "purchase" track/],
  ["duplicate track", () => run(with_("SECURITY_TRACKS", [...real.SECURITY_TRACKS, real.SECURITY_TRACKS[0]])), /duplicate track id/],
  ["unknown track", () => run(withTrack("purchase", { id: "rental" })), /unknown track id/],
  ["thin track", () => run(withTrack("training", { points: ["one", "two"] })), /needs 3/],
  ["no enquiry", () => run(withTrack("installation", { enquiry: "" })), /missing enquiry/],
  ["vague enquiry", () => run(withTrack("installation", { enquiry: "Hello OKHub" })), /does not say what it is about/],
  [
    "track drops access control",
    () =>
      run(
        withTrack("purchase", {
          tagline: "Cameras for your site.",
          summary: "We supply cameras.",
          points: ["Cameras.", "More cameras.", "Recorders."],
          enquiry: "Hello OKHub, CCTV quote please.",
        }),
      ),
    /does not mention access control/,
  ],
  ["track drops CCTV", () => run(withTrack("training", { tagline: "Doors.", summary: "Locks and readers.", points: ["a door", "a lock", "a reader"], enquiry: "Door course" })), /does not mention CCTV/],
  ["single course", () => run(with_("COURSES", real.COURSES.slice(0, 1))), /needs installer and operator/],
  ["thin course", () => run(withCourse("operator", { modules: ["Live view of cameras", "Door users"] })), /needs 5/],
  ["course without access module", () => run(withCourse("installer", { modules: ["Cameras 1", "Cameras 2", "Cameras 3", "Cameras 4", "Cameras 5"] })), /no access control module/],
  ["course without CCTV module", () => run(withCourse("operator", { modules: ["Door 1", "Door 2", "Door 3", "Door 4", "Door 5"] })), /no CCTV module/],
  ["bad course slug", () => run(withCourse("installer", { slug: "Installer Course" })), /slug is not/],
  ["no access hardware", () => run(with_("EQUIPMENT", real.EQUIPMENT.filter((g) => g.slug === "cameras" || g.slug === "recording"))), /no access control hardware/],
  ["no cameras", () => run(with_("EQUIPMENT", real.EQUIPMENT.filter((g) => g.slug === "access"))), /no cameras/],
  ["no survey step", () => run(with_("INSTALL_STEPS", real.INSTALL_STEPS.filter((s) => s.title !== "Site survey"))), /no site survey/],
  ["no handover step", () => run(with_("INSTALL_STEPS", real.INSTALL_STEPS.filter((s) => !/hand over/i.test(s.title)))), /no handover/],
  ["short checklist", () => run(with_("QUOTE_CHECKLIST", real.QUOTE_CHECKLIST.slice(0, 3))), /needs 5/],
  ["title drops access control", () => run(with_("SERVICE_TITLE", "CCTV & Surveillance")), /must name CCTV and access control/],

  // links
  ["dead related link", () => run(with_("RELATED", [{ label: "x", href: "/products/no-such", detail: "y" }])), /does not resolve/],
  ["external related link", () => run(with_("RELATED", [{ label: "x", href: "https://example.org", detail: "y" }])), /not internal/],

  // wiring
  ["page stops importing data", () => wiring(["app/services/cctv-surveillance/page.tsx", 'from "@/lib/security"', 'from "@/lib/other"']), /does not import/],
  ["page loses a section", () => wiring(["app/services/cctv-surveillance/page.tsx", 'id="purchase"', 'id="buy"']), /no #purchase section/],
  ["index keeps old name", () => wiring(["app/services/page.tsx", 'title: "CCTV & Access Control"', 'title: "CCTV & Surveillance"']), /does not list/],
  ["catalog keeps old name", () => wiring(["components/ServicesSection.tsx", 'title: "CCTV & Access Control"', 'title: "CCTV & Surveillance"']), /still says|does not list/],
  ["catalog slug map breaks", () => wiring(["components/ServicesSection.tsx", '"CCTV & Access Control": "cctv-surveillance"', '"CCTV": "cctv-surveillance"']), /slugMap/],
  ["slug removed from site", () => wiring(["lib/site.ts", '  "cctv-surveillance",\n', ""]), /SERVICE_SLUGS/],
];

const failed = [];
let passed = 0;
for (const [name, fn, expect] of cases) {
  let problems;
  try { problems = fn(); } catch (e) { problems = [`threw: ${e.message}`]; }
  const ok = expect === 0 ? problems.length === 0 : problems.some((p) => expect.test(p));
  if (ok) passed++; else failed.push({ name, problems, expect });
}
if (failed.length === 0) {
  console.log(`PASS  ${passed}/${cases.length} security tests`);
  process.exit(0);
}
console.error(`FAIL  ${failed.length}/${cases.length} security tests`);
for (const { name, problems, expect } of failed) {
  console.error(`  ${name}  (expected ${expect === 0 ? "no problems" : expect})`);
  for (const p of problems) console.error(`      ${p}`);
}
process.exit(1);
