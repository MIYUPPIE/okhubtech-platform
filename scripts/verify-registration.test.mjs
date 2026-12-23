#!/usr/bin/env node
/**
 * Gate tests for the cohort schedule, the registration data and the
 * registration export gate (scripts/verify-registration.mjs).
 *
 * The cases pin what was asked for on 2026-12-23: the 4IR Bootcamp cohort
 * meets 12pm to 3pm, drones are in the plan, and registration for the cohort
 * and the Engineering Family Challenge shows on the home page and the pages
 * around it. Each checker case also proves the gate can fail.
 *
 *   node --test scripts/verify-registration.test.mjs
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import { BOOTCAMP_PAGE, cohortProblems } from "../lib/bootcamp-page.ts";
import { clockLabel, cohortDays, cohortSchedule, sessionHours, slotLabel } from "../lib/cohort-schedule.ts";
import { announcementKeys, bootcampRegistration, droneWeek, registrationState } from "../lib/registration.ts";
import { checkPage, expectations, textOf } from "./verify-registration.mjs";

const edit = (change) => {
  const doc = structuredClone(BOOTCAMP_PAGE);
  change(doc);
  return doc;
};

test("clockLabel speaks 12-hour time", () => {
  assert.equal(clockLabel(720), "12pm");
  assert.equal(clockLabel(720, true), "12:00pm");
  assert.equal(clockLabel(820), "1:40pm");
  assert.equal(clockLabel(900), "3pm");
  assert.equal(clockLabel(570), "9:30am");
  assert.equal(clockLabel(0), "12am");
  assert.equal(clockLabel(Number.NaN), "");
});

test("slotLabel adds am/pm the way the timetable stores afternoons (1:00 to 6:59 are pm)", () => {
  assert.equal(slotLabel("12:00 to 12:20"), "12:00pm to 12:20pm");
  assert.equal(slotLabel("1:40 to 2:40"), "1:40pm to 2:40pm");
  assert.equal(slotLabel("9:00 to 9:20"), "9:00am to 9:20am");
  assert.equal(slotLabel("11:15 to 12:30"), "11:15am to 12:30pm");
  assert.equal(slotLabel("noon"), "noon", "unreadable text comes back unchanged");
  assert.equal(slotLabel("x to y"), "x to y");
});

test("the 2027 cohort meets 12pm to 3pm, in term and in the holidays", () => {
  for (const t of BOOTCAMP_PAGE.timetable.tables) assert.equal(sessionHours(t), "12pm to 3pm", t.id);
  assert.equal(cohortSchedule(BOOTCAMP_PAGE.timetable.tables), "Saturdays in term and Monday to Friday in the holidays, 12pm to 3pm");
  assert.equal(cohortDays(BOOTCAMP_PAGE.timetable.tables), "Saturdays in term and Monday to Friday in the holidays");
  assert.match(BOOTCAMP_PAGE.hero.intro, /12pm to 3pm/);
  assert.match(BOOTCAMP_PAGE.timetable.intro, /12pm to 3pm/);
});

test("the shipped plan still adds up after the move to 12pm and the drone week", () => {
  assert.deepEqual(cohortProblems(BOOTCAMP_PAGE), []);
});

test("tables with different hours each keep their own", () => {
  const doc = edit((d) => {
    d.timetable.tables[1].slots = [{ time: "9:00 to 12:00", activity: "Build", kind: "practical" }];
  });
  assert.equal(
    cohortSchedule(doc.timetable.tables),
    "Saturdays in term, 12pm to 3pm and Monday to Friday in the holidays, 9am to 12pm",
  );
  assert.equal(bootcampRegistration(doc).hours, "", "no single hours line when the tables disagree");
});

test("empty and unreadable timetables say nothing rather than something wrong", () => {
  assert.equal(cohortSchedule([]), "");
  assert.equal(sessionHours({ slots: [{ time: "soon", activity: "x", kind: "theory" }] }), "");
});

test("drones are in the plan, and the site only mentions them while they are", () => {
  assert.equal(droneWeek(BOOTCAMP_PAGE), 7);
  const month2 = BOOTCAMP_PAGE.curriculum.months[1];
  assert.match(month2.title, /drones/i);
  assert.ok(BOOTCAMP_PAGE.challenges.events.some((e) => /drone/i.test(e.title)));
  assert.ok(BOOTCAMP_PAGE.challenges.prizes.includes("Best Drone Pilot"));
  assert.match(BOOTCAMP_PAGE.seo.description, /drones/);

  const without = edit((d) => {
    for (const m of d.curriculum.months) for (const w of m.weeks) {
      w.activity = w.activity.replace(/drone/gi, "rover");
      w.output = w.output.replace(/drone/gi, "rover");
    }
  });
  assert.equal(droneWeek(without), null);
  assert.equal(bootcampRegistration(without).droneWeek, null);
});

test("bootcampRegistration reads every figure from the document", () => {
  const r = bootcampRegistration(BOOTCAMP_PAGE);
  assert.equal(r.name, "4IR Bootcamp");
  assert.equal(r.intake, "2027 cohort");
  assert.equal(r.ageRange, "10 to 16");
  assert.equal(r.hours, "12pm to 3pm");
  assert.equal(r.tuition, "₦150,000");
  assert.equal(r.months, 4);
  assert.equal(r.href, "/bootcamp");

  const moved = bootcampRegistration(
    edit((d) => {
      d.cohort.intake = "2028 cohort";
      d.cohort.ageMin = 9;
    }),
  );
  assert.equal(moved.intake, "2028 cohort");
  assert.equal(moved.ageRange, "9 to 16");
});

test("EFC registration only reads as open on a clear yes from the API", () => {
  assert.deepEqual(registrationState(null), { kind: "soon" });
  assert.deepEqual(registrationState({ registration_open: false }), { kind: "soon" });
  assert.deepEqual(registrationState({ registration_open: "true" }), { kind: "soon" }, "a string is not a yes");
  assert.deepEqual(registrationState({ name: "EFC 2027", registration_open: true, schedule: { registration_closes_at: "2027-03-01" } }), {
    kind: "open",
    edition: "EFC 2027",
    closes: "2027-03-01",
  });
  assert.deepEqual(registrationState({ registration_open: true, schedule: null }), { kind: "open", edition: "", closes: null });
});

test("the header bar drops a programme on its own pages only", () => {
  assert.deepEqual(announcementKeys("/"), ["bootcamp", "efc"]);
  assert.deepEqual(announcementKeys("/schools/"), ["bootcamp", "efc"]);
  assert.deepEqual(announcementKeys("/bootcamp"), ["efc"]);
  assert.deepEqual(announcementKeys("/bootcamp/"), ["efc"]);
  assert.deepEqual(announcementKeys("/efc/register/"), ["bootcamp"]);
  assert.deepEqual(announcementKeys("/efcx"), ["bootcamp", "efc"], "a prefix is not a section");
  assert.deepEqual(announcementKeys("/bootcamp-old"), ["bootcamp", "efc"]);
});

test("textOf reads text through React's markup", () => {
  assert.equal(textOf("<p>12pm<!-- --> to <b>3pm</b></p>").trim(), "12pm to 3pm");
  assert.equal(textOf("<script>var x='Apply'</script><p>A &amp; B</p>").trim(), "A & B");
});

const cohort = bootcampRegistration(BOOTCAMP_PAGE);
const want = expectations(cohort, "Engineering Family Challenge");
const homeOk = `
  <div role="region"><a href="/bootcamp/">4IR Bootcamp 2027 cohort now enrolling, 12pm to 3pm Apply</a><a href="/efc/">Engineering Family Challenge</a></div>
  <section id="register"><p>Registration open</p><button data-lead-kind="bootcamp_application">Apply</button>
  <a href="/bootcamp">See the programme</a><a href="/efc/">See the challenge</a></section>`;

test("the export gate passes a home page that carries both registrations", () => {
  assert.deepEqual(checkPage(homeOk, want["index.html"]), []);
});

test("the export gate fails a home page without the band", () => {
  const problems = checkPage(homeOk.replace('id="register"', 'id="other"'), want["index.html"]);
  assert.ok(problems.some((p) => /id="register"/.test(p)), JSON.stringify(problems));
});

test("the export gate fails a home page without the apply button or the challenge link", () => {
  const noApply = checkPage(homeOk.replace('data-lead-kind="bootcamp_application"', ""), want["index.html"]);
  assert.ok(noApply.some((p) => /bootcamp_application/.test(p)));
  const noEfc = checkPage(homeOk.replaceAll('href="/efc/"', 'href="/x"').replaceAll("Engineering Family Challenge", ""), want["index.html"]);
  assert.ok(noEfc.some((p) => /\/efc\//.test(p)));
  assert.ok(noEfc.some((p) => /Engineering Family Challenge/.test(p)));
});

test("the export gate fails a home page with the old hours", () => {
  const problems = checkPage(homeOk.replace("12pm to 3pm", "9am to 1:30pm"), want["index.html"]);
  assert.ok(problems.some((p) => /12pm to 3pm/.test(p)), JSON.stringify(problems));
});

test("a link counts with or without the trailing slash, and only for that path", () => {
  assert.deepEqual(checkPage('<a href="/bootcamp/">x</a>', { hrefs: ["/bootcamp"] }), []);
  assert.deepEqual(checkPage('<a href="/bootcamp">x</a>', { hrefs: ["/bootcamp/"] }), []);
  assert.equal(checkPage('<a href="/bootcamp-old/">x</a>', { hrefs: ["/bootcamp"] }).length, 1);
});

test("/bootcamp must say when sessions run", () => {
  assert.ok(want["bootcamp/index.html"].text.includes("Saturdays in term and Monday to Friday in the holidays, 12pm to 3pm"));
});
