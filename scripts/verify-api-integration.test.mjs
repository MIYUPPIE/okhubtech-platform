import assert from "node:assert/strict";

const fs = await import("node:fs");

const apiSource = fs.readFileSync("lib/php-api.ts", "utf8");
const newsletterSource = fs.readFileSync("components/NewsletterForm.tsx", "utf8");
const pageSource = fs.readFileSync("app/page.tsx", "utf8");

assert.match(apiSource, /\/api\/v1\/\$\{path\}/);
assert.match(newsletterSource, /postPhpApi/);
// The home page copy is static (scripts/verify-home.mjs forbids a runtime
// fetch there, for SEO); the PHP API serves the contact form.
const contactSource = fs.readFileSync("components/ContactSection.tsx", "utf8");
assert.match(contactSource, /postPhpApi/);
assert.doesNotMatch(pageSource, /PHP_API_URL/);

console.log("API integration gate passed");
