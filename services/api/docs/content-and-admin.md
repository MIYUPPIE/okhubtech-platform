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
| nfc | document | n/a | /nfc: hero, search title, card names and minimums, chip and extra wording, and every price (breaks per card, chip, extras, setup, design) |
| bootcamp | document | n/a | all of /bootcamp: the enrolling cohort (programme name, intake, ages, months, weeks, tuition, practical/theory split), hero and its figures, promises, method, week-by-week plan, timetables, laptop, teach-to-learn and marks, challenges, fees, store packages and guide prices, the build list's headings, YouTube panel, closing panel |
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

The /bootcamp cohort is numbers plus words. Tuition, store guide prices,
ages, months, weeks and the practical/theory split are typed as numbers
under Cohort and hero (and on each store package); the words never type
them, they write `{tuition}`, `{ageRange}`, `{weeks}`, `{practical}` and
so on. A save is refused when the plan stops adding up: weeks must run 1
to the number of weeks across the months in order, practical and theory
add up to 100, marks add up to 100, each timetable runs forwards with no
gap and keeps theory within 5 points of the stated share, the laptop stays
both an admission requirement and "not included", nothing is both
included and not included, and store guide prices run low to high. The
words "academy" and "kids" and the brief's internal planning figures
(budget, revenue, surplus) are refused. The apply form records
`cohort.intake` ("2027 cohort") on every bootcamp application.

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
`scripts/verify-programmes.mjs` on the site and `ContentValidator` here.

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
- NFC orders: every order from `/nfc` with its PDF and WhatsApp delivery
  status; download the PDF, resend failed ones, set production status.
  See [nfc-orders.md](nfc-orders.md).

## Orders and enquiries (leads)

Every order, application, quote and "talk about a project" button on the
site opens a short form (`components/leads/LeadDialog.tsx`). The form posts
to `POST /api/v1/leads`; the visitor then gets a reference such as
`OKH-261223-K4F9` and a "Continue on WhatsApp" link with the details and the
reference typed in. If the API is down or fails, the form still offers the
WhatsApp link (without a reference) and says the record was not saved, so a
lead is never lost.

| Kind | Where | Details |
|---|---|---|
| kit_order | /kits (each card, and "Ask on WhatsApp") | kits (slug, option, qty 1 to 500), delivery town |
| bootcamp_application | /bootcamp | cohort, who is applying, student's name and age, schedule, laptop |
| school_proposal | /schools | school, role, town, students, lab packs / training / both, teachers, start |
| cctv_quote | /services/cctv-surveillance, the home CCTV band | training / purchase / installation, kind of site, town, people to train |
| service_enquiry | every /services page, /services | service, message |
| project_enquiry | every /portfolio page | project, message |

The plain "talk to us" links (header, floating button, contact page, home
hero, closing panels) stay direct WhatsApp chats.

**Contract.** `contracts/leads/lead.schema.json` at the site root is the
source of truth; `resources/contracts/leads/` here is a byte-identical copy.
`App\Leads\LeadContract` turns it into the Laravel rules, so the API and
the form cannot disagree. To add a field: edit the schema, copy it here,
mirror it in `lib/leads-contract.ts` (the site's `npm test` names every
difference), then `php artisan test`.

**Kit prices.** The API prices every kit order from the *published* kits
(what the admin last saved), ignores any price the browser sends, and
applies the school discount from `config('okhub.kit_discount_tiers')`. Those
tiers must equal `DISCOUNT_TIERS` in the site's `lib/kits.ts`; the site's
`npm test` fails if they differ. An unknown or hidden kit, or an option the
kit does not have, is refused with a field error.

**Admin.** Inbox > Orders and enquiries: filter by kind and status, open one
to see the kit lines and total or the answers in words, "WhatsApp them" to
reply from the team's phone, "Update status" to move it through new,
contacted, won and lost with a private note. Whoever changes the status is
recorded as the handler. The menu badge and the dashboard count new ones.

**Email.** Each lead is emailed to `OKHUB_LEADS_EMAIL` (falls back to
`OKHUB_NOTIFY_EMAIL`; empty means store only). A mail failure is logged as
`lead.notify_failed` and the lead is still saved and answered with 201.
Stored leads log `lead.stored` with the kind and page.

**Abuse.** 10 requests a minute per IP. The hidden `website` field is a
honeypot: a bot that fills it gets a normal-looking 201 and nothing is
stored or sent (logged as `lead.honeypot`).

**Browser test.** `scripts/e2e-leads.mjs` (see its header for how to run it
against a built site and a local API).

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
   OKHUB_LEADS_EMAIL=info@okhubtech.com   # orders and enquiries; defaults to OKHUB_NOTIFY_EMAIL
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
| Mail server rejects a lead's email | Lead saved, visible in the admin, visitor still sent to WhatsApp with the reference | `storage/logs/laravel.log`: `lead.notify_failed` |
| API down when a visitor orders | No record; the visitor is told and still sent to WhatsApp with every detail, without a reference | the WhatsApp chat itself |
| Schema changed in lib/ but contract not rebuilt | `npm test` fails | `content contract is stale` |
