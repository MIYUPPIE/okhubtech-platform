# Site content, admin panel and deployment

How okhubtech.com's editable content works, how to run the admin, and how to
deploy both halves on cPanel.

## The shape of it

```
 lib/*.ts (site repo)  --build-contract-->  contracts/content/  (schemas, rules)
        |                                         |
        |  seed (database/content/*.json)         |  copy in resources/contracts/content/
        v                                         v
  okhub:content-import  ------------>  content_entries  <---- Filament admin (/admin)
                                            |      \
                                            |       content_revisions (every save)
                                            v
                              GET /api/v1/content/{collection}   (ETag, 60s cache)
                                 |                         |
               npm run build (prebuild sync)          visitor's browser
               runs the site gates, writes             useLiveContent(): swaps in a
               .content/snapshot.json, pages           newer version that passes
               bake it into static HTML                the same schema
```

Three promises hold the design together:

1. **Nothing the admin saves can break a rule the site enforces.** Every save
   runs the JSON Schema generated from the site's TypeScript types, the
   forbidden-claim patterns copied from the site's gates, and the
   cross-checks in `App\Content\ContentValidator`. A refused save writes
   nothing and lists every problem.
2. **The site never depends on the API being up.** The build falls back to
   `lib/*.ts` per collection; the browser keeps the built copy on any error.
3. **Every edit can be undone.** Each save keeps a revision; "Restore" in the
   History tab saves the old version as a new one.

## Collections

| Name | Kind | Admin can add/delete | Where it shows |
|---|---|---|---|
| products | collection | yes | /products, /products/{slug}, practice pages |
| kits | collection | no (needs a photo) | /kits, /schools |
| lab | collection | yes | /lab |
| practices | collection | no (each is a route) | /services/{ai,web,data,robotics} pages |
| bootcamp-projects | collection | yes | /bootcamp, /studio, /schools |
| security | document | n/a | /services/cctv-surveillance |
| home | document | n/a | the whole of /: hero, lanes, CCTV band, order cards, numbers, office, services, reels heading, FAQ, closing panel, search title |
| portfolio | collection | yes | /portfolio cards and each /portfolio/{slug} case study: summary, tags, pictures, opening paragraph, at-a-glance facts, how it works, result, build files, search snippet |
| portfolio-page | document | n/a | /portfolio around the cards (hero, count line, section headings, closing panel, search title) and the labels every case study shares |
| services | collection | no (each is a route) | /services/{3d-technologies,cybersecurity,digital-marketing,drone-technology,networking,renewable-energy}, and their title and line on /services |
| pages | document | n/a | /about and /contact: hero, figures, the two lists, the story, the message form (also on /studio), direct channels, further reading, search titles |
| site | document | n/a | the contact details on every page (phone, email, address, social pages, bank details), applied at the next build |

The home page never takes a typed price or count. Copy writes a token such
as `From {kitFrom}` and the site fills it from the catalogue; the numbers
band picks what to count. The tokens are listed under each box in the
admin and come from `HOME_TOKENS` in `lib/home.ts` (generated into
`rules.json`). An unknown token, a typed naira price, a "500+" style
figure or a link to a page the site lacks is refused on save or at build,
and the build keeps the last good copy. The line above the headline is
optional: clear the field and the page shows none. The search title and
description take effect on the next build; everything else also updates
on the live page within a minute.

/about and /contact follow the same rule: counts and contact details are
`{tokens}` (`{productCount}`, `{phone}`, `{email}`, listed under each box and
generated from `PAGE_TOKENS` in `lib/pages.ts`), and a link is a page on the
site, a file under `public/`, or one of `{mailto}`, `{tel}`, `{whatsapp}`,
`{instagram}`, `{facebook}`. A note on a service page links with
`[label](/path)`. The gate for all three is `scripts/verify-pages.mjs`.

The contact details ("site") are not refreshed in the browser: they sit in
every page, the footer, the search engines' business data and the NFC order
PDF. The prebuild sync checks the API's copy (schema, the display number is
the dialled number, no retired number or okhub.tech address), writes it to
`.content/snapshot.json`, `next.config.ts` passes it to the build as
`OKHUB_SITE_CONTACT`, and `lib/contact.ts` applies it. With no API or a
refused copy the build uses `CONTACT_DEFAULTS` in `lib/contact.ts`, which
stays the only place a contact detail is typed (`scripts/verify-contact.mjs`).
After changing them, rebuild and redeploy the site.

Keys (slug or id) are locked after creation: URLs, photos and
cross-references point at them.

A new product added in the admin appears on /products straight away and
opens at `/products/view#{slug}` until the next site build gives it its own
static page.

A new portfolio project works the same way: it shows on /portfolio
straight away and opens at `/portfolio/view#{slug}` until the next build.
Its pictures and build files are paths of files already in the site's
`public/` folder (the build refuses a path that is not there, and the share
image must be one of `public/media/og/*.png`). Copy never types a figure
nothing backs: no "500+" and no "students trained" style claims, on save
and at build. The index count line writes `{projects}` and `{withFiles}`.

Kit prices edited in the admin override the printed catalogue on the live
site. The site's catalogue gate keeps checking `lib/kits.ts` against the
PDF; keep both in step when prices change.

## Changing the shape of content

The contract is generated, never hand-edited. To add a field:

1. Add it to the type in `lib/<module>.ts` (with JSDoc rule tags such as
   `@minItems 2`, `@pattern ^https://`, `@minLength 1`).
2. From the site root: `npm run content:contract`. This rewrites the schemas,
   the rules, the API's copy, the seeds and the browser validators.
3. Add the field to the admin form in
   `app/Filament/Resources/<Collection>/<X>Resource.php`.
4. `php artisan test` here and `npm test` at the root. The round-trip test
   fails if a form drops or mangles any field.

`npm test` fails if the committed contract is stale.

## Admin panel

- URL: `{API origin}/admin`
- Roles: `admin` (content, messages, team), `editor` (content and
  messages), `none` (no access; use it instead of deleting an account).
- First admin, on the server:
  `php artisan okhub:admin you@okhubtech.com --name="Your Name"`
  (prompts for a password of 12+ characters; never passed as an argument).
- Messages: opening a new one marks it "open" so two people do not both
  answer. "Reply by email" opens your mail client addressed to the sender.
  Bots that fill the hidden honeypot field are stored as spam and not emailed.
- Newsletter: "Download active subscribers (CSV)" streams the list.
- NFC orders: every order from `/nfc` with its PDF and WhatsApp delivery
  status; download the PDF, resend failed ones, set production status.
  See [nfc-orders.md](nfc-orders.md).

## Commands

| Command | What it does |
|---|---|
| `php artisan okhub:content-import` | Adds seed content that is missing. Never overwrites admin edits. Safe on every deploy. |
| `php artisan okhub:content-import --force [collection...]` | Replaces content with the seed. Old versions stay in History. |
| `php artisan okhub:admin {email} [--role=editor]` | Creates or updates an account. |
| `php artisan test` | Content rules, API, admin forms, EFC. |

## Deploying on cPanel

### The API (a subdomain, e.g. api.okhubtech.com)

1. Create the subdomain and set its document root to
   `services/api/public` of the uploaded code.
2. Create a MySQL database and user in cPanel.
3. `.env` (copy `.env.example`):
   ```
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://api.okhubtech.com
   DB_CONNECTION=mysql
   DB_HOST=localhost
   DB_DATABASE=...
   DB_USERNAME=...
   DB_PASSWORD=...
   SESSION_SECURE_COOKIE=true
   CORS_ALLOWED_ORIGINS=https://okhubtech.com,https://www.okhubtech.com
   MAIL_MAILER=smtp
   MAIL_HOST=mail.okhubtech.com
   MAIL_PORT=465
   MAIL_SCHEME=smtps
   MAIL_USERNAME=...
   MAIL_PASSWORD=...
   MAIL_FROM_ADDRESS=no-reply@okhubtech.com
   MAIL_FROM_NAME="OKHub Technology"
   OKHUB_NOTIFY_EMAIL=info@okhubtech.com
   WHATSAPP_TOKEN=...                  # NFC orders, see nfc-orders.md
   WHATSAPP_PHONE_NUMBER_ID=...
   WHATSAPP_ORDER_TO=2349069958990
   ```
4. In the cPanel terminal, from `services/api/`:
   ```bash
   composer install --no-dev --optimize-autoloader   # also publishes the admin's CSS/JS
   php artisan key:generate                           # first deploy only
   php artisan migrate --force
   php artisan okhub:content-import
   php artisan okhub:admin you@okhubtech.com          # first deploy only
   php artisan config:cache && php artisan route:cache && php artisan view:cache
   ```
5. Check: `curl https://api.okhubtech.com/api/v1/health` and
   `curl -I https://api.okhubtech.com/api/v1/content/products` (expect an
   `ETag` header). Sign in at `/admin`.

PHP 8.2+ with `intl`, `mbstring`, `pdo_mysql`, `xml`, `zip`. No queue worker
or cron is needed: mail is sent during the request and failures are logged
(`contact.notify_failed`) without losing the message.

### The site

Build with the API origin so pages bake in the latest content and browsers
refresh it:

```bash
NEXT_PUBLIC_PHP_API_URL=https://api.okhubtech.com \
CONTENT_REQUIRE_API=1 \
npm run deploy:pack
```

`CONTENT_REQUIRE_API=1` stops the build if any collection did not come from
the API or was refused by a gate, so a production build never silently ships
the fallback. The build log names the source of every collection:

```
content: products           API vecc5b9d50e333912 (29 items)
content: kits               lib/ (API copy refused)
           - ignite-genesis: list price 15000 is not above the selling price 15000
```

Leave it unset for local builds: with no API configured every page uses
`lib/*.ts`.

## Where it can break, and what happens

| Failure | Effect | Where you see it |
|---|---|---|
| API down at build | That build ships lib/ content | build log `lib/ (API unreachable)`; fails with CONTENT_REQUIRE_API=1 |
| Admin content passes PHP rules but fails a site-only gate (e.g. an unknown Instagram reel, a lab link to a page that does not exist) | Build uses lib/ for that collection; browsers still show the API copy after load, because it passes the schema | build log `API copy refused` with reasons |
| API down for visitors | Built copy stays; nothing shown to the visitor | none needed |
| Site built without NEXT_PUBLIC_PHP_API_URL | Browser refresh is off (it will not call localhost from a visitor's machine) | `apiReachable()` in lib/content/live.ts |
| Mail server rejects | Message saved, visible in the admin, no email | `storage/logs/laravel.log`: `contact.notify_failed` |
| WhatsApp refuses an NFC order or is not configured | Order and PDF saved as `whatsapp_failed`; customer gets the share sheet / wa.me hand-off | admin NFC orders (reason on the order), `nfc.whatsapp_failed` in the log |
| Schema changed in lib/ but contract not rebuilt | `npm test` fails | `content contract is stale` |
