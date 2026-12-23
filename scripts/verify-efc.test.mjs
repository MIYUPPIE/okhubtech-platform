// Gate tests for scripts/verify-efc.mjs: the live repo passes, and each kind
// of drift the gate exists for is caught.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkContract, checkRules, clientCalls, efcRoutes, loadEfc, parsePhpConfig, run } from "./verify-efc.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const phpSource = readFileSync(`${ROOT}/services/api/config/efc.php`, "utf8");
const routesSource = readFileSync(`${ROOT}/services/api/routes/api.php`, "utf8");
const apiSource = readFileSync(`${ROOT}/lib/efc-api.ts`, "utf8");

// The PHP parser.
assert.deepEqual(parsePhpConfig("<?php\nreturn ['a' => [1, 2.5, 'x\\'y'], 'b' => env('X', 3), 'c' => [true, null]];"), {
  a: [1, 2.5, "x'y"],
  b: null,
  c: [true, null],
});
const php = parsePhpConfig(phpSource);
assert.equal(php.programmes.beng.cadre, "engineer");
assert.equal(php.rubric.functionality.weight, 25);

// The live repo is clean.
const live = await run(ROOT);
assert.deepEqual(live.problems, []);
assert.ok(live.routes >= 40, `expected the full EFC route table, parsed ${live.routes}`);

// Rules drift is caught: change one fact on the API side at a time.
const ts = await loadEfc(ROOT);
const clone = () => structuredClone(php);

let p = clone();
p.rubric.functionality.weight = 30;
assert.ok(checkRules(p, ts).some((m) => m.includes("rubric")), "rubric weight drift");

p = clone();
p.programmes.hnd.cadre = "technician";
assert.ok(checkRules(p, ts).some((m) => m.includes("programme hnd")), "programme cadre drift");

p = clone();
p.milestones[0].due_week = 3;
assert.ok(checkRules(p, ts).some((m) => m.includes("milestones")), "milestone week drift");

p = clone();
p.defaults.viva_pass_mark = 6;
const vivaProblems = checkRules(p, ts);
assert.ok(vivaProblems.some((m) => m.includes("defaults")), "threshold drift");
assert.ok(vivaProblems.some((m) => m.includes("viva pass mark")), "prose threshold drift");

p = clone();
p.awards = Array.isArray(p.awards) ? [...p.awards, "best_poster"] : { ...p.awards, best_poster: "Best poster" };
assert.ok(checkRules(p, ts).some((m) => m.includes("awards")), "award drift");

// Contract drift is caught in both directions.
const routes = efcRoutes(routesSource);
const calls = clientCalls(apiSource);
assert.ok(routes.has("POST /editions/{}/register"));
assert.ok(routes.has("GET /judge/teams"));
assert.ok(calls.has("GET /admin/editions/{}/participants"), "query strings are stripped");

const extraCall = new Set([...calls, "POST /me/team/boost"]);
assert.ok(checkContract(routes, extraCall).some((m) => m.includes("/me/team/boost")), "client calls a missing route");

const fewerCalls = new Set([...calls].filter((c) => c !== "POST /admin/editions/{}/publish"));
assert.ok(checkContract(routes, fewerCalls).some((m) => m.includes("publish")), "route without a screen");

console.log("verify-efc gate tests passed");
