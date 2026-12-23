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

// The footer once shipped a newsletter <form action="#"> that sent nothing,
// while this working form sat unused. The footer must render the real one.
const footerSource = fs.readFileSync("components/Footer.tsx", "utf8");
assert.match(footerSource, /<NewsletterForm\s*\/>/, "Footer must render <NewsletterForm />");
assert.doesNotMatch(footerSource, /action="#"/, "Footer must not contain a form that posts nowhere");
assert.doesNotMatch(newsletterSource, /className=\{`sr-only/, "the subscribe result must be visible, not screen-reader only");
