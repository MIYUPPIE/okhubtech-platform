#!/usr/bin/env node
/**
 * Browser test for the site header (components/Header.tsx) against the built
 * static export.
 *
 *   npm run build
 *   python3 -m http.server 8799 --directory out      (any static server)
 *   NAV_SITE=http://127.0.0.1:8799 node scripts/e2e-nav.mjs
 *
 * Playwright is not a project dependency. Point PLAYWRIGHT_FROM at any
 * file inside a node_modules tree that has playwright-core, and CHROME at a
 * Chrome binary if it is not /usr/bin/google-chrome.
 *
 * Phone (390px) and tablet (820px):
 *   - the Menu button is visible, the desktop nav is not
 *   - opening it sets aria-expanded, shows the panel, focuses the first link,
 *     locks page scroll and marks the current page with aria-current
 *   - Tab stays inside the header while the menu is open
 *   - Escape closes it and returns focus to the button
 *   - following a link navigates and closes the menu
 *   - widening the window to desktop closes it
 * Desktop (1440px):
 *   - the Menu button is hidden
 *   - the Expertise dropdown opens from the keyboard and closes on Escape
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url);
const { chromium } = require("playwright-core");

const SITE = (process.env.NAV_SITE ?? "http://127.0.0.1:8799").replace(/\/$/, "");
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", headless: true });
let failures = 0;

async function check(name, fn) {
  try {
    await fn();
    console.log(`  ok   ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`  FAIL ${name}\n       ${String(error.message).split("\n")[0]}`);
  }
}

const menuButton = (page) => page.locator("header button[aria-controls]", { hasText: /^(Menu|Close)/ });
const panel = async (page) => page.locator(`[id="${await menuButton(page).getAttribute("aria-controls")}"]`);

// The Expertise button also has aria-controls, so find the menu button by its label.
const MENU_EXPANDED = `window.menuExpanded = () => [...document.querySelectorAll("header button[aria-controls]")]
  .find((b) => /^(Menu|Close)/.test(b.textContent ?? ""))?.getAttribute("aria-expanded")`;

async function openPage(width, path = "/services/") {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 1180 } });
  const page = await context.newPage();
  await page.addInitScript(MENU_EXPANDED);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${SITE}${path}`, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector("header button[aria-controls]") !== null);
  return { context, page, errors };
}

for (const [label, width] of [["phone", 390], ["tablet", 820]]) {
  console.log(`${label} (${width}px)`);
  const { context, page, errors } = await openPage(width);
  const button = menuButton(page);

  await check("Menu button visible, desktop nav hidden", async () => {
    assert.ok(await button.isVisible());
    assert.equal(await button.getAttribute("aria-expanded"), "false");
    assert.equal(await page.locator('header nav[aria-label="Main"]').isVisible(), false);
  });

  await check("opening shows the panel, focuses the first link and locks scroll", async () => {
    await button.click();
    assert.equal(await button.getAttribute("aria-expanded"), "true");
    assert.ok(await (await panel(page)).isVisible());
    await page.waitForFunction(() => document.activeElement?.closest("[id]")?.tagName === "DIV" || document.activeElement?.tagName === "A");
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), "A");
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), "hidden");
    const box = await (await panel(page)).boundingBox();
    assert.ok(box && box.height > 400, `panel should fill the screen, got height ${box?.height}`);
  });

  await check("current page carries aria-current", async () => {
    const current = (await panel(page)).locator('a[aria-current="page"]');
    assert.ok((await current.count()) >= 1, "no aria-current link in the menu");
    assert.match((await current.first().getAttribute("href")) ?? "", /^\/services\/?$/);
  });

  await check("Tab stays inside the header", async () => {
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press("Tab");
      assert.ok(await page.evaluate(() => Boolean(document.activeElement?.closest("header"))), `focus left the header after ${i + 1} tabs`);
    }
  });

  await check("Escape closes and returns focus to the button", async () => {
    await page.keyboard.press("Escape");
    assert.equal(await button.getAttribute("aria-expanded"), "false");
    assert.equal(await (await panel(page)).isVisible(), false);
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), "");
    assert.ok(await button.evaluate((el) => el === document.activeElement));
  });

  await check("following a link navigates and closes the menu", async () => {
    await button.click();
    await (await panel(page)).locator('a[href^="/contact"]').first().click();
    await page.waitForURL(/\/contact\/?$/);
    await page.waitForFunction(() => menuExpanded() === "false");
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), "");
  });

  await check("widening to desktop closes the menu", async () => {
    await button.click();
    assert.equal(await button.getAttribute("aria-expanded"), "true");
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForFunction(() => menuExpanded() === "false");
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), "");
  });

  await check("no page errors", async () => assert.deepEqual(errors, []));
  await context.close();
}

console.log("desktop (1440px)");
{
  const { context, page, errors } = await openPage(1440, "/");
  await check("Menu button hidden, desktop nav visible", async () => {
    assert.equal(await menuButton(page).isVisible(), false);
    assert.ok(await page.locator('header nav[aria-label="Main"]').isVisible());
  });
  await check("Expertise dropdown opens from the keyboard and closes on Escape", async () => {
    const expertise = page.locator("header button", { hasText: "Expertise" });
    await expertise.focus();
    await page.keyboard.press("Enter");
    assert.equal(await expertise.getAttribute("aria-expanded"), "true");
    const list = page.locator(`[id="${await expertise.getAttribute("aria-controls")}"]`);
    assert.ok((await list.locator("a").count()) >= 4);
    await page.keyboard.press("Tab");
    assert.ok(await page.evaluate(() => document.activeElement?.tagName === "A"));
    await page.keyboard.press("Escape");
    assert.equal(await expertise.getAttribute("aria-expanded"), "false");
  });
  await check("no page errors", async () => assert.deepEqual(errors, []));
  await context.close();
}

await browser.close();
if (failures) {
  console.error(`FAIL  ${failures} header check(s) failed`);
  process.exit(1);
}
console.log("PASS  header works on phone, tablet and desktop");
