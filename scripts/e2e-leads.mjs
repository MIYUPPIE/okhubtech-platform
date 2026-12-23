#!/usr/bin/env node
/**
 * Browser test for the order / enquiry dialog (components/leads/) against
 * the built static export and a running API.
 *
 *   # 1. the API, with the site's origin allowed
 *   cd services/api && CORS_ALLOWED_ORIGINS=http://127.0.0.1:8799 php artisan serve --port=8000
 *   # 2. the site, built against that API
 *   NEXT_PUBLIC_PHP_API_URL=http://127.0.0.1:8000 npm run build
 *   python3 -m http.server 8799 --directory out
 *   # 3. this test
 *   PLAYWRIGHT_FROM=/path/to/node_modules/playwright-core/index.js \
 *   LEADS_SITE=http://127.0.0.1:8799 node scripts/e2e-leads.mjs
 *
 * LEADS_MOCK_API=1 answers POST /api/v1/leads in the browser instead of
 * calling the API (for checking the dialog alone). Without it, the success
 * case writes a real row to `leads`: run it against a local database.
 *
 * Playwright is not a project dependency: PLAYWRIGHT_FROM points at any
 * file inside a node_modules tree that has playwright-core. CHROME overrides
 * /usr/bin/google-chrome.
 *
 * Checks, from a kit card's "Order on WhatsApp" button on /kits/:
 *   - the dialog opens, is modal and labelled, and focus moves into it
 *   - an empty submit shows inline errors on name and phone and focuses the first
 *   - a filled submit shows a reference (OKH-YYMMDD-XXXX) and a WhatsApp link
 *     whose text carries that reference and the kit
 *   - Escape closes it and focus returns to the button
 *   - with the API down, the dialog says it was not saved and still offers
 *     a WhatsApp link with the details (and no reference)
 *   - a 422 from the API puts the server's message on the field and offers
 *     a way to skip to WhatsApp
 * Then every other kind, from the page that offers it: the smallest valid
 * form is accepted by the API (so the dialog and the Laravel rules agree)
 * and comes back with a reference.
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url);
const { chromium } = require("playwright-core");

const SITE = (process.env.LEADS_SITE ?? "http://127.0.0.1:8799").replace(/\/$/, "");
const PAGE = process.env.LEADS_PAGE ?? "/kits/";
const MOCK = process.env.LEADS_MOCK_API === "1";
const REF = /^OKH-\d{6}-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/;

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

/** A fresh page on /kits/ with the API answered as `api` says: "real", "mock", "down" or "422". */
async function openKits(api) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  const posted = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/api/v1/leads", async (route) => {
    posted.push(route.request().postDataJSON());
    if (api === "down") return route.abort("connectionrefused");
    if (api === "422") {
      return route.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({ message: "The phone field format is invalid.", errors: { phone: ["The phone or whatsapp number field format is invalid."] } }),
      });
    }
    if (api === "mock") {
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ ref: "OKH-261223-K4F9", kind: "kit_order" }) });
    }
    return route.continue();
  });
  await page.goto(`${SITE}${PAGE}`, { waitUntil: "load" });
  const trigger = page.locator('li[id] [data-lead-kind="kit_order"]').first();
  await trigger.waitFor();
  return { context, page, errors, posted, trigger, dialog: page.locator('dialog[data-lead-dialog="kit_order"]') };
}

const fill = async (dialog) => {
  await dialog.getByLabel("Your name").fill("E2E Tester");
  await dialog.getByLabel("Phone or WhatsApp number").fill("0803 123 4567");
};

console.log(`dialog on ${SITE}${PAGE} (${MOCK ? "mocked API" : "real API"})`);
{
  const { context, page, errors, posted, trigger, dialog } = await openKits(MOCK ? "mock" : "real");
  const kitName = (await trigger.locator("xpath=ancestor::li[1]//h3").first().textContent())?.trim() ?? "";

  await check("the button opens a modal, labelled dialog and moves focus into it", async () => {
    await trigger.click();
    await dialog.waitFor({ state: "visible" });
    assert.equal(await dialog.evaluate((d) => d.open && d.matches(":modal")), true);
    const labelled = await dialog.evaluate((d) => document.getElementById(d.getAttribute("aria-labelledby") ?? "")?.textContent);
    assert.equal(labelled, "Order kits");
    assert.equal(await dialog.evaluate((d) => d.contains(document.activeElement)), true);
  });

  await check("the kit on the card is already chosen", async () => {
    const chosen = await dialog.locator('select[name="details.items.0.slug"] option:checked').textContent();
    assert.ok(chosen?.startsWith(kitName), `expected ${kitName}, got ${chosen}`);
  });

  await check("an empty submit shows field errors and focuses the first", async () => {
    await dialog.getByRole("button", { name: "Save and continue" }).click();
    for (const label of ["Your name", "Phone or WhatsApp number"]) {
      const input = dialog.getByLabel(label);
      assert.equal(await input.getAttribute("aria-invalid"), "true", label);
      const described = await input.getAttribute("aria-describedby");
      assert.match((await page.locator(`[id="${described}"]`).textContent()) ?? "", /is required\./);
    }
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("name")), "name");
    assert.equal(posted.length, 0, "nothing is sent until the form is filled");
  });

  await check("a filled submit shows the reference and a WhatsApp link that carries it", async () => {
    await fill(dialog);
    await dialog.getByRole("button", { name: "Save and continue" }).click();
    const ref = ((await dialog.locator("[data-lead-ref]").textContent({ timeout: 10_000 })) ?? "").trim();
    assert.match(ref, REF);
    const href = (await dialog.locator('a[data-lead-whatsapp="saved"]').getAttribute("href")) ?? "";
    assert.match(href, /^https:\/\/wa\.me\/\d+\?text=/);
    const text = decodeURIComponent(href.split("text=")[1] ?? "");
    assert.ok(text.includes(`Reference: ${ref}`), text);
    assert.ok(text.includes(`1 x ${kitName}`), text);
    assert.equal(await dialog.locator('a[data-lead-whatsapp="saved"]').getAttribute("target"), "_blank");
    assert.equal(posted.length, 1);
    assert.equal(posted[0].kind, "kit_order");
    assert.equal(posted[0].source_page, new URL(`${SITE}${PAGE}`).pathname);
    assert.equal(posted[0].details.items[0].qty, 1);
    assert.equal("price" in posted[0].details.items[0], false, "the browser never sends a price");
  });

  await check("Escape closes the dialog and focus returns to the button", async () => {
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.equal(await trigger.evaluate((b) => b === document.activeElement), true);
  });

  await check("no page errors", async () => assert.deepEqual(errors, []));
  await context.close();
}

console.log("API down");
{
  const { context, errors, trigger, dialog } = await openKits("down");
  await check("the dialog says it was not saved and still offers WhatsApp with the details", async () => {
    await trigger.click();
    await fill(dialog);
    await dialog.getByRole("button", { name: "Save and continue" }).click();
    await dialog.getByText("We could not save this just now.").waitFor();
    const href = (await dialog.locator('a[data-lead-whatsapp="unsaved"]').getAttribute("href")) ?? "";
    const text = decodeURIComponent(href.split("text=")[1] ?? "");
    assert.match(href, /^https:\/\/wa\.me\/\d+\?text=/);
    assert.ok(text.includes("Name: E2E Tester") && text.includes("Phone: 0803 123 4567"), text);
    assert.equal(text.includes("Reference:"), false);
  });
  await check("no page errors", async () => assert.deepEqual(errors, []));
  await context.close();
}

console.log("API refuses a field");
{
  const { context, errors, trigger, dialog } = await openKits("422");
  await check("the server's message shows on the field, with a way to skip to WhatsApp", async () => {
    await trigger.click();
    await fill(dialog);
    await dialog.getByRole("button", { name: "Save and continue" }).click();
    const phone = dialog.getByLabel("Phone or WhatsApp number");
    await dialog.getByText("The phone or whatsapp number field format is invalid.").waitFor();
    assert.equal(await phone.getAttribute("aria-invalid"), "true");
    assert.match((await dialog.locator('a[data-lead-whatsapp="skip"]').getAttribute("href")) ?? "", /^https:\/\/wa\.me\//);
  });
  await check("no page errors", async () => assert.deepEqual(errors, []));
  await context.close();
}

/** Each other kind: where its button is, and the least a visitor must fill in. */
const OTHER_KINDS = [
  ["/bootcamp/", "bootcamp_application", async (d) => d.getByLabel("Student's age").fill("12")],
  ["/schools/", "school_proposal", async (d) => {
    await d.getByLabel("School name").fill("E2E College");
    await d.getByLabel("Your role").fill("Principal");
    await d.getByLabel("Town or city").fill("Ibadan");
    await d.getByLabel("Number of students").fill("120");
  }],
  ["/services/cctv-surveillance/", "cctv_quote", async (d) => {
    await d.getByLabel("Kind of site").selectOption("school");
    await d.getByLabel("Town or city").fill("Ibadan");
  }],
  ["/services/networking/", "service_enquiry", async (d) => d.getByLabel("What do you need?").fill("A campus network.")],
  ["/services/", "service_enquiry", async (d) => {
    await d.getByLabel("Service", { exact: true }).selectOption("networking");
    await d.getByLabel("What do you need?").fill("A campus network.");
  }],
  ["/portfolio/hydroponics/", "project_enquiry", async (d) => d.getByLabel("What should it do?").fill("One for our farm.")],
];

for (const [path, kind, fillKind] of OTHER_KINDS) {
  console.log(`${kind} on ${path}`);
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  if (MOCK) {
    await page.route("**/api/v1/leads", (route) =>
      route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ ref: "OKH-261223-K4F9", kind }) }),
    );
  }
  await check("the smallest valid form is accepted and returns a reference", async () => {
    await page.goto(`${SITE}${path}`, { waitUntil: "load" });
    await page.locator(`[data-lead-kind="${kind}"]`).first().click();
    const dialog = page.locator(`dialog[data-lead-dialog="${kind}"]`);
    await dialog.waitFor({ state: "visible" });
    await fill(dialog);
    await fillKind(dialog);
    await dialog.getByRole("button", { name: "Save and continue" }).click();
    const ref = ((await dialog.locator("[data-lead-ref]").textContent({ timeout: 10_000 })) ?? "").trim();
    assert.match(ref, REF);
  });
  await check("no page errors", async () => assert.deepEqual(errors, []));
  await context.close();
}

await browser.close();
if (failures) {
  console.error(`FAIL  ${failures} lead dialog check(s) failed`);
  process.exit(1);
}
console.log("PASS  orders are recorded, then handed to WhatsApp, and never lost when the API fails");
