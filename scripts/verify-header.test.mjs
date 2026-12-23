#!/usr/bin/env node
// Source checks for the site header (components/Header.tsx). The browser
// behaviour is covered by scripts/e2e-nav.mjs; these run in the commit gate.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const header = readFileSync(new URL("../components/Header.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const headerTag = header.match(/<header[\s\S]*?className=\{`([\s\S]*?)`\}/)?.[1] ?? "";
let passed = 0;
const test = (name, fn) => {
  fn();
  passed += 1;
  console.log(`  ok  ${name}`);
};

test("header has no backdrop-filter (it would clip the fixed menu panel to the bar)", () => {
  assert.ok(headerTag.includes("sticky"), "no <header> className found");
  assert.doesNotMatch(headerTag, /backdrop-(blur|filter|saturate)|\bfilter\b|transform|will-change/);
});

test("menu button exposes its state and the panel it controls", () => {
  assert.match(header, /aria-expanded=\{menuOpen\}/);
  assert.match(header, /aria-controls=\{menuId\}/);
  assert.match(header, /id=\{menuId\}/);
  assert.match(header, /hidden=\{!menuOpen\}/);
});

test("menu button is labelled with text, not only an icon", () => {
  assert.match(header, /menuOpen \? "Close" : "Menu"/);
});

test("menu panel is phone and tablet only, and fills the screen below the bar", () => {
  const panel = header.match(/id=\{menuId\}[\s\S]*?className="([^"]+)"/)?.[1] ?? "";
  for (const cls of ["fixed", "inset-x-0", "bottom-0", "overflow-y-auto", "lg:hidden"]) assert.ok(panel.split(/\s+/).includes(cls), `panel lacks ${cls}`);
});

test("current page is marked with aria-current", () => {
  assert.ok((header.match(/aria-current=/g) ?? []).length >= 3);
});

test("Escape, scroll lock, focus and desktop-width close are wired", () => {
  assert.match(header, /event\.key === "Escape"/);
  assert.match(header, /style\.overflow = "hidden"/);
  assert.match(header, /firstLinkRef\.current\?\.focus\(\)/);
  assert.match(header, /matchMedia\("\(min-width: 1024px\)"\)/);
});

test("menu animation exists and respects reduced motion", () => {
  assert.match(header, /motion-safe:animate-\[okhub-menu-in/);
  assert.match(css, /@keyframes okhub-menu-in/);
});

console.log(`PASS  header source checks (${passed})`);
