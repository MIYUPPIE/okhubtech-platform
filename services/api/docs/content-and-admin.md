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
| nfc | document | n/a | /nfc: hero, search title, card names and minimums, chip and extra wording, and every price (breaks per card, chip, extras, setup, design) |
| bootcamp | document | n/a | /bootcamp around the build list: cohort name and status, hero line, headings, YouTube panel, closing title |
| schools | document | n/a | /schools: hero, parts, pathway, tools, tracks, training options, handover, book blurb, lab pack copy, who does what, targets, footage, closing |
| studio | document | n/a | /studio: hero and its numbers, showreel, levels, build log, cohort teaser, numbers strip, services, closing |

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

Keys (slug or id) are locked after creation: URLs, photos and
cross-references point at them.

A new product added in the admin appears on /products straight away and
opens at `/products/view#{slug}` until the next site build gives it its own
static page.

/bootcamp, /schools and /studio work the same way: counts are tokens such
as `{BuildCount}` (from the published bootcamp builds) or `{KitCount}`,
listed under each box and generated from `BOOTCAMP_TOKENS`,
`SCHOOLS_TOKENS` and `STUDIO_TOKENS`. The /studio numbers pick what to
count; the old "500+ trained" figures and the impact strip are gone. These
three pages take admin edits on the next site build (they stay plain
server-rendered pages). What stays in code: the YouTube channel
(`lib/bootcamp.ts`), the book, the ten sessions and the three-day
timetable (`lib/schools.ts`, which must match the schools PDF word for
word), the lab packs and their totals (`lib/kits.ts`), and all footage
(`lib/media.ts`). The rules for all four page documents are
`scripts/verify-pages.mjs` on the site and `ContentValidator` here.

NFC prices go live without a rebuild. The page swaps in a newer "nfc"
document only when it passes the schema and the same price checks the
admin save runs (`pricingProblems` in `lib/nfc.ts`), and then for
everything at once: the card list, the running total, the order PDF and
the WhatsApp caption all price from that one accepted copy, which the
order carries (`Order.catalogue`). A customer never sees one price and is
sent another. Card sizes, chip memory, which card takes which extra, the
tap actions and the delivery promises are fixed in `lib/nfc.ts`.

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
| Schema changed in lib/ but contract not rebuilt | `npm test` fails | `content contract is stale` |
