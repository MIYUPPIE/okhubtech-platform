#!/usr/bin/env node
/**
 * Gate: the site keeps to the "Industrial clarity" direction
 * (docs/design/industrial-clarity.md). Chosen on 2026-12-23 because the
 * previous look (cream hero boxes, gold-tinted icon chips, 12px card text,
 * bubble corners, glows) read as cluttered and hard to read.
 *
 * Each rule is a pattern in a className that brings that look back:
 *
 *  cream     a cream or beige panel colour (#f4f1e8 and friends)
 *  gold-tint a translucent gold wash (bg-gold-primary/10, border-gold-primary/30)
 *            gold is a solid fill for the primary action, never a tint
 *  tiny-text an arbitrary text size under 13px (text-[11px], text-[0.7rem])
 *  bubble    an arbitrary corner radius over 1rem / 16px (rounded-[2rem])
 *  wash      a light gradient (from-white, from-gray-50, via-[#f…]) used as a
 *            panel ground; dark scrims over media (from-black/70) are fine
 *  glow      a gold glow shadow or a 2xl shadow
 *
 * Scope: app/ and components/, minus the admin panel, the EFC app, the NFC
 * card designer (user-chosen card colours) and the 3D office scene, which
 * draw their own surfaces.
 *
 * Deterministic, offline, no dependencies.
 *   node scripts/verify-design.mjs [root]
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import process from "node:process";

const ROOT = process.argv[2] ?? new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const DIRS = ["app", "components"];
const SKIP = [
  ["app", "admin"],
  ["app", "efc"],
  ["components", "admin"],
  ["components", "efc"],
  ["components", "nfc"],
  ["components", "office3d"],
  ["app", "api"],
  // The home session's unused hero draft: imported nowhere, staged in that
  // session's index, and not this gate's to rewrite. Delete this line if it
  // is ever imported.
  ["components", "RedesignHero.tsx"],
].map((parts) => parts.join(sep));

export const RULES = [
  {
    id: "cream",
    re: /\b(?:bg|from|via|to)-\[#(?:f4f1e8|f5f0e6|faf7ef|f6f1e7|fbf8f1|f3eee3|fff8e1|fffaf0)\]/gi,
    why: "cream panel: the ground is paper #f7f7f5 or a white card",
  },
  {
    id: "gold-tint",
    re: /\b(?:bg|border|ring|from|via|to)-gold-(?:primary|secondary|deep)\/\d+/g,
    why: "gold tint: gold is a solid fill on the primary action, never a wash",
  },
  {
    id: "tiny-text",
    re: /\btext-\[(?:(?:[0-9]|1[0-2])(?:\.\d+)?px|0?\.(?:[0-6]\d*|7[0-9]*)rem)\]/g,
    why: "text under 13px: use text-xs (13px) at the smallest",
  },
  {
    id: "bubble",
    re: /\brounded(?:-[tblr]{1,2})?-\[(?:(?:1\.[0-9]+|[2-9](?:\.\d+)?)rem|(?:1[7-9]|[2-9]\d)px|calc\([^\]]*\))\]/g,
    why: "corner over 1rem: use rounded-xl (cards) or rounded-full (pills)",
  },
  {
    id: "wash",
    re: /\b(?:from|via|to)-(?:white|gray-\d+|neutral-\d+|stone-\d+|zinc-\d+|amber-\d+|yellow-\d+)(?![\w/-]*\/[0-9])\b/g,
    why: "light gradient ground: panels are flat",
  },
  {
    id: "glow",
    re: /\bshadow-(?:2xl|\[[^\]]*(?:247|255),\s*(?:184|215|183)[^\]]*\])/g,
    why: "glow: no gold glows or heavy shadows",
  },
];

/** Problems in one file's text, as { rule, match, line }. */
export function check(text) {
  const problems = [];
  for (const rule of RULES) {
    for (const m of text.matchAll(rule.re)) {
      const line = text.slice(0, m.index).split("\n").length;
      problems.push({ rule: rule.id, match: m[0], line, why: rule.why });
    }
  }
  return problems;
}

/**
 * globals.css is unlayered, so it beats Tailwind's layered utilities. A
 * `padding` shorthand on .container-default therefore zeroes every pt-* / pb-*
 * written next to it: it hid the hero's top space and the gap above "More
 * work" on every case study. Only padding-inline is allowed there.
 */
export function checkCss(css) {
  const problems = [];
  for (const m of css.matchAll(/\.container-default\s*\{([^}]*)\}/g)) {
    if (/(^|[\s;])padding\s*:/.test(m[1])) {
      const line = css.slice(0, m.index).split("\n").length;
      problems.push({ rule: "shorthand", match: ".container-default { padding: ... }", line, why: "use padding-inline: the shorthand overrides pt-*/pb-* utilities" });
    }
  }
  return problems;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (/\.(tsx|ts|css)$/.test(name)) yield path;
  }
}

function main() {
  const found = [];
  for (const top of DIRS) {
    for (const path of walk(join(ROOT, top))) {
      const rel = relative(ROOT, path);
      if (SKIP.some((s) => rel === s || rel.startsWith(s + sep))) continue;
      if (rel.endsWith(".css")) continue;
      for (const p of check(readFileSync(path, "utf8"))) found.push({ file: rel, ...p });
    }
  }
  for (const p of checkCss(readFileSync(join(ROOT, "app", "globals.css"), "utf8"))) found.push({ file: join("app", "globals.css"), ...p });
  if (found.length === 0) {
    console.log("PASS  design direction held: no cream panels, gold tints, tiny text, bubble corners, washes or glows");
    return;
  }
  const byFile = new Map();
  for (const f of found) byFile.set(f.file, [...(byFile.get(f.file) ?? []), f]);
  console.error(`FAIL  ${found.length} design problem(s) in ${byFile.size} file(s) - see docs/design/industrial-clarity.md`);
  for (const [file, list] of [...byFile].sort()) {
    console.error(`\n  ${file}`);
    for (const f of list) console.error(`    ${String(f.line).padStart(4)}  ${f.rule.padEnd(9)} ${f.match}`);
  }
  process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) main();
