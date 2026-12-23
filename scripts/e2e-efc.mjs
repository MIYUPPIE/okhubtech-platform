#!/usr/bin/env node
/**
 * Opt-in browser test of the Engineering Family Challenge, end to end, against
 * a real PHP API and the real static export. Not part of `npm test`: it needs
 * two running servers and a browser.
 *
 * Every screen is driven through the browser at least once:
 *   organiser opens registration -> landing shows it -> a student registers
 *   -> organiser verifies them -> they sign the charter and create a team ->
 *   (teammates, work logs and milestones go through the API for speed) ->
 *   a judge scores in the console, and the marks survive a reload ->
 *   organiser publishes -> landing shows results -> certificate verifies.
 *
 * Setup (use a THROWAWAY database, this test writes to it):
 *   cd services/api && touch /tmp/efc-e2e.sqlite
 *   DB_DATABASE=/tmp/efc-e2e.sqlite php artisan migrate --force
 *   DB_DATABASE=/tmp/efc-e2e.sqlite php artisan db:seed --class='Database\Seeders\EfcPilotSeeder' --force
 *   DB_DATABASE=/tmp/efc-e2e.sqlite EFC_ADMIN_TOKEN=e2e-organiser-token-123456 \
 *     CORS_ALLOWED_ORIGINS=http://127.0.0.1:4310 php artisan serve --port=8000
 *   npm run build && python3 -m http.server 4310 --bind 127.0.0.1 --directory out
 *   npm i --no-save playwright-core && node scripts/e2e-efc.mjs
 *
 * Env: EFC_SITE (http://127.0.0.1:4310), EFC_API (http://127.0.0.1:8000),
 * EFC_ADMIN_TOKEN, EFC_EDITION (efc-2027-pilot), CHROME (/usr/bin/google-chrome).
 */

import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url);
const { chromium } = require("playwright-core");

const SITE = process.env.EFC_SITE ?? "http://127.0.0.1:4310";
const API = `${process.env.EFC_API ?? "http://127.0.0.1:8000"}/api/v1/efc`;
const ADMIN = process.env.EFC_ADMIN_TOKEN ?? "e2e-organiser-token-123456";
const EDITION = process.env.EFC_EDITION ?? "efc-2027-pilot";
const run = Date.now().toString(36);

async function api(method, path, { token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Accept: "application/json", "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(json)}`);
  return json;
}
const admin = (method, path, body) => api(method, `/admin${path}`, { token: ADMIN, body });

const step = (name) => console.log(`  - ${name}`);

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", headless: true });
const context = await browser.newContext();
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (m) => {
  if (m.type() === "error" && !/status of (401|404|422)/.test(m.text())) consoleErrors.push(m.text());
});
page.on("dialog", (d) => d.accept(d.type() === "prompt" ? "E2E note" : undefined));

const year = new Date().getUTCFullYear();

try {
  // 1. Organiser opens registration from the console.
  step("organiser signs in and opens registration");
  const start = await admin("GET", `/editions/${EDITION}`);
  assert.equal(start.status, "draft", "start from the freshly seeded draft edition");
  await page.goto(`${SITE}/efc/organiser/`);
  await page.fill("#efc-token", ADMIN);
  await page.click("button:has-text('Sign in')");
  await page.waitForSelector("#org-edition");
  await page.selectOption("#org-edition", EDITION);
  await page.click("button:has-text('Move to Registration')");
  await page.waitForSelector("button:has-text('Back to In preparation')");
  assert.equal((await admin("GET", `/editions/${EDITION}`)).status, "registration");

  // 2. The landing page reads it live.
  step("landing page shows the open edition and its hub");
  await page.goto(`${SITE}/efc/`);
  await page.getByText("OKHub Ibadan").first().waitFor();
  await page.getByText(/Registration/).first().waitFor();

  // 3. A student registers through the form.
  step("engineer registers through the form");
  const edition = await api("GET", `/editions/${EDITION}`);
  const hubId = String(edition.hubs[0].id);
  await page.goto(`${SITE}/efc/register/`);
  await page.click("[role=radio]:has-text('Engineer')");
  await page.selectOption("#reg-programme", "beng");
  await page.selectOption("#reg-institution_type", "university");
  await page.fill("#reg-institution_name", "University of Ibadan");
  await page.fill("#reg-course_of_study", "Mechanical Engineering");
  await page.fill("#reg-level", "400L");
  await page.fill("#reg-completion_year", String(year + 1));
  await page.fill("#reg-proof_of_study_url", "https://example.com/id.jpg");
  await page.fill("#reg-full_name", "Ada Engineer");
  await page.fill("#reg-email", `ada.${run}@example.com`);
  await page.fill("#reg-phone", "0803 000 1111");
  await page.fill("#reg-date_of_birth", "2002-03-04");
  await page.fill("#reg-state_of_residence", "Oyo");
  await page.selectOption("#reg-hub_id", hubId);
  await page.click("button[type=submit]:has-text('Register')");
  const engineerToken = (await page.locator("[data-testid=efc-token]").innerText()).trim();
  assert.match(engineerToken, /^efcp_/);

  // 4. Organiser verifies that student in the participants tab.
  step("organiser verifies the student");
  await page.goto(`${SITE}/efc/organiser/`);
  await page.waitForSelector("#org-edition");
  await page.selectOption("#org-edition", EDITION);
  await page.click("nav[aria-label='Organiser sections'] button:has-text('participants')");
  await page.getByText("Ada Engineer").first().waitFor();
  await page.click("button:text-is('Verify')");
  await page.getByText("Ada Engineer verified.").waitFor();

  // Teammates register through the API, from two other institutions.
  const others = {};
  const base = (cadre, extra) => ({
    cadre,
    full_name: `${cadre[0].toUpperCase()}${cadre.slice(1)} ${run}`,
    email: `${cadre}.${run}@example.com`,
    phone: "+234 803 000 2222",
    date_of_birth: "2003-06-15",
    state_of_residence: "Oyo",
    study_status: "current_student",
    completion_year: year + 1,
    proof_of_study_url: "https://example.com/id.jpg",
    hub_id: Number(hubId),
    matching_opt_in: false,
    ...extra,
  });
  const payloads = {
    technologist: base("technologist", { programme: "hnd", institution_type: "polytechnic", institution_name: "The Polytechnic, Ibadan", course_of_study: "EEE Technology", level: "HND1" }),
    technician: base("technician", { programme: "nd", institution_type: "polytechnic", institution_name: "Federal Polytechnic Ede", course_of_study: "Electrical Technology", level: "ND2" }),
    craftsman: base("craftsman", { programme: "ntc", institution_type: "technical_college", institution_name: "Government Technical College Ibadan", course_of_study: "Fabrication and Welding", level: "NTC3" }),
  };
  for (const [cadre, body] of Object.entries(payloads)) {
    const r = await api("POST", `/editions/${EDITION}/register`, { body });
    others[cadre] = { id: r.participant.id, token: r.access_token };
    await admin("PATCH", `/participants/${r.participant.id}/verification`, { verification_status: "verified", note: null });
    await api("POST", "/me/charter", { token: r.access_token, body: { accept: true } });
  }

  // 5. The student signs the charter and creates a team on the dashboard.
  step("student signs the charter and creates a team");
  // Registration saved the token in this browser, so the dashboard signs in by itself.
  await page.goto(`${SITE}/efc/dashboard/`);
  await page.click("button:has-text('I agree and sign')");
  await page.getByText("Charter signed.").first().waitFor();
  await page.fill("#team-name", "Alpha Works");
  await page.click("button:has-text('Create team')");
  const code = (await page.locator("[data-testid=invite-code]").innerText()).trim();
  assert.ok(code.length >= 6, `invite code shown, got "${code}"`);
  for (const m of Object.values(others)) await api("POST", "/teams/join", { token: m.token, body: { invite_code: code } });
  await page.reload();
  await page.getByText("Government Technical College Ibadan").first().waitFor();

  // Build phase through the API.
  step("build phase: work logs, milestones, final submission");
  await admin("POST", `/editions/${EDITION}/status`, { status: "team_formation" });
  await admin("POST", `/editions/${EDITION}/status`, { status: "building" });
  const members = { engineer: { token: engineerToken }, ...others };
  const cadres = Object.keys(members);
  const me = await api("GET", "/me", { token: engineerToken });
  const teamId = me.team.id;
  for (const [j, cadre] of cadres.entries()) {
    const verifier = members[cadres[(j + 1) % 4]].token;
    for (let k = 0; k < 3; k++) {
      const c = await api("POST", "/team/contributions", {
        token: members[cadre].token,
        body: { category: ["design", "integration", "testing", "fabrication"][j], title: `${cadre} work ${k}`, description: "Detailed description of the work done on the prototype this session.", evidence_url: "https://example.com/p.jpg", hours: 6, worked_on: new Date().toISOString().slice(0, 10) },
      });
      await api("POST", `/team/contributions/${c.id}/verify`, { token: verifier });
    }
  }
  for (const key of ["design_review", "build_plan", "mid_build", "test_log"]) {
    await api("PUT", `/team/milestones/${key}`, { token: others.technician.token, body: { evidence_url: "https://example.com/m.pdf" } });
    await admin("PUT", `/teams/${teamId}/milestones/${key}/review`, { review_status: "accepted" });
  }
  await api("PUT", "/team/final", { token: others.craftsman.token, body: { final_summary: "A working defect detector for a sachet water line. ".repeat(3), bom_cost_ngn: 250000, local_content_percent: 70, demo_video_url: "https://example.com/demo.mp4" } });
  await admin("POST", `/editions/${EDITION}/status`, { status: "judging" });
  await admin("PUT", `/teams/${teamId}/demo`, { working_demo: true });
  const judges = [];
  for (let n = 0; n < 3; n++) {
    const j = await admin("POST", `/editions/${EDITION}/judges`, { name: `Judge ${n} ${run}`, email: `judge${n}.${run}@example.com`, affiliation: "Nigerian Society of Engineers" });
    judges.push(j.access_token);
  }

  // 6. A judge scores in the console; the marks come back after a reload.
  step("judge scores in the console and the marks persist");
  await page.goto(`${SITE}/efc/judge/`);
  await page.fill("#efc-token", judges[0]);
  await page.click("button:has-text('Sign in')");
  await page.click("aside button:has-text('Alpha Works')");
  await page.locator("#s-functionality").fill("9");
  await page.locator("#s-innovation").fill("8.5");
  await page.click("button:has-text('Save scores')");
  await page.locator("aside").getByText("scored").first().waitFor();
  await page.reload();
  await page.click("aside button:has-text('Alpha Works')");
  assert.equal(await page.locator("#s-functionality").inputValue(), "9");
  assert.equal(await page.locator("#s-innovation").inputValue(), "8.5");
  const roster = (await api("GET", "/judge/teams", { token: judges[1] }))[0].members;
  for (const token of judges.slice(1)) {
    await api("PUT", `/judge/teams/${teamId}/score`, { token, body: { functionality: 8, innovation: 8, technical_quality: 8, collaboration: 8, affordability: 8, scalability: 8, safety_concern: false } });
    await api("PUT", `/judge/teams/${teamId}/vivas`, { token, body: { vivas: roster.map((m) => ({ participant_id: m.id, score: 7 })) } });
  }

  // 7. Organiser publishes from the results tab.
  step("organiser publishes the results");
  await page.goto(`${SITE}/efc/organiser/`);
  await page.waitForSelector("#org-edition");
  await page.selectOption("#org-edition", EDITION);
  await page.click("nav[aria-label='Organiser sections'] button:has-text('results')");
  await page.click("button:has-text('Publish results')");
  await page.getByText(/Published: \d+ awards, \d+ certificates\./).waitFor();

  // 8. The landing page shows the winners; a certificate verifies.
  step("landing shows results and a certificate verifies");
  await page.goto(`${SITE}/efc/`);
  await page.getByText("Alpha Works").first().waitFor();
  const mine = await api("GET", "/me", { token: engineerToken });
  const cert = mine.certificates?.[0]?.code;
  assert.ok(cert, "the engineer holds a certificate");
  await page.goto(`${SITE}/efc/verify/?code=${cert}`);
  const card = await page.locator("[data-testid=certificate]").innerText();
  assert.match(card, /Ada Engineer/);

  assert.deepEqual(consoleErrors, [], "no unexpected console errors");
  console.log(`PASS  EFC end to end: registered, verified, formed, built, judged, published, certificate ${cert}`);
} catch (e) {
  await page.screenshot({ path: process.env.E2E_SHOT ?? "efc-e2e-failure.png", fullPage: true }).catch(() => {});
  console.error(`FAIL  ${e.message}`);
  if (consoleErrors.length) console.error(consoleErrors.join("\n"));
  process.exitCode = 1;
} finally {
  await browser.close();
}
