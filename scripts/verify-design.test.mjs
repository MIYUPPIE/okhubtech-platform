#!/usr/bin/env node
/**
 * Tests for scripts/verify-design.mjs: each rule fires on the markup that
 * brought the old look back, and stays quiet on what the direction allows.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { check, checkCss } from "./verify-design.mjs";

const rules = (text) => check(text).map((p) => p.rule);
let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
};

test("cream panel fires", () => assert.deepEqual(rules('className="bg-[#f4f1e8] p-6"'), ["cream"]));
test("paper and card grounds pass", () =>
  assert.deepEqual(rules('className="bg-[#f7f7f5] bg-white dark:bg-[#141414] bg-[#0e0e0e]"'), []));

test("gold wash fires", () => assert.deepEqual(rules('className="bg-gold-primary/10 border-gold-primary/30"'), ["gold-tint", "gold-tint"]));
test("solid gold fill passes", () => assert.deepEqual(rules('className="bg-gold-primary text-black"'), []));

test("11px and 0.7rem text fire", () =>
  assert.deepEqual(rules('className="text-[11px]" className="text-[0.7rem]" className="text-[0.65rem]"'), ["tiny-text", "tiny-text", "tiny-text"]));
test("13px and larger arbitrary text pass", () =>
  assert.deepEqual(rules('className="text-[13px] text-[0.9375rem] text-[clamp(2rem,4vw,3rem)]"'), []));

test("bubble corners fire", () =>
  assert.deepEqual(rules('className="rounded-[2rem]" className="rounded-[1.6rem]" className="rounded-[calc(1.6rem-1.5px)]" className="rounded-t-[24px]"'), ["bubble", "bubble", "bubble", "bubble"]));
test("card and pill corners pass", () => assert.deepEqual(rules('className="rounded-xl rounded-full rounded-[0.75rem] rounded-[12px]"'), []));

test("light gradient ground fires", () =>
  assert.deepEqual(rules('className="bg-gradient-to-br from-white via-gray-50 to-white"'), ["wash", "wash", "wash"]));
test("dark scrim over media passes", () =>
  assert.deepEqual(rules('className="bg-gradient-to-t from-black/80 via-black/20 to-transparent dark:from-white/10"'), []));

test("gold glow and 2xl shadow fire", () =>
  assert.deepEqual(rules('className="shadow-[0_10px_30px_rgba(247,184,1,0.35)]" className="shadow-2xl"'), ["glow", "glow"]));
test("a small shadow passes", () => assert.deepEqual(rules('className="shadow-sm shadow-lg"'), []));

test("the line number points at the offending line", () => {
  const [p] = check('const a = 1;\nconst b = 2;\n<div className="rounded-[2rem]" />');
  assert.equal(p.line, 3);
});

test("a padding shorthand on .container-default fires; padding-inline passes", () => {
  assert.equal(checkCss(".container-default {\n  max-width: 1280px;\n  padding: 0 1.5rem;\n}").length, 1);
  assert.equal(checkCss("@media (min-width: 1024px) { .container-default { padding: 0 2.5rem; } }").length, 1);
  assert.equal(checkCss(".container-default {\n  padding-inline: 1.5rem;\n}").length, 0);
});

test("the CLI fails on a violating tree, passes on a clean one, skips the NFC designer and covers the EFC app", () => {
  const root = mkdtempSync(join(tmpdir(), "okhub-design-"));
  try {
    mkdirSync(join(root, "app/about"), { recursive: true });
    mkdirSync(join(root, "app/efc"), { recursive: true });
    mkdirSync(join(root, "components/nfc"), { recursive: true });
    writeFileSync(join(root, "app/globals.css"), ".container-default { padding-inline: 1.5rem; }");
    writeFileSync(join(root, "app/efc/page.tsx"), '<div className="rounded-xl bg-white" />');
    writeFileSync(join(root, "components/nfc/x.tsx"), '<div className="shadow-2xl" />');
    writeFileSync(join(root, "app/about/page.tsx"), '<div className="rounded-xl bg-white" />');
    const run = () => {
      try {
        execFileSync(process.execPath, [new URL("./verify-design.mjs", import.meta.url).pathname, root], { stdio: "pipe" });
        return 0;
      } catch (err) {
        return { code: err.status, out: String(err.stderr) };
      }
    };
    assert.equal(run(), 0);
    writeFileSync(join(root, "app/about/page.tsx"), '<div className="rounded-[2rem] bg-white" />');
    const bad = run();
    assert.equal(bad.code, 1);
    assert.match(bad.out, /app\/about\/page\.tsx/);
    assert.match(bad.out, /bubble/);
    // The EFC app was exempt until 2026-12-23; it now keeps the house style too.
    writeFileSync(join(root, "app/about/page.tsx"), '<div className="rounded-xl bg-white" />');
    writeFileSync(join(root, "app/efc/page.tsx"), '<div className="rounded-[2rem] bg-gold-primary/10" />');
    const efc = run();
    assert.equal(efc.code, 1);
    assert.match(efc.out, /app\/efc\/page\.tsx/);
    assert.match(efc.out, /gold-tint/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

console.log(`PASS  ${passed}/${passed} design-verifier tests`);
