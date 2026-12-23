## OKHub Technology website

okhubtech.com: a static Next.js 16 site (App Router, TypeScript, Tailwind v4)
backed by one PHP service, the Laravel 12 + Filament API in
[services/api](services/api/README.md).

### How it fits together

| Part | Where | What it does |
| --- | --- | --- |
| Site | repo root, built to `out/` | Static HTML on cPanel. No server code runs in it. |
| API and admin | `services/api` | Content for every page, contact and newsletter, orders and enquiries (leads), NFC card orders, the Engineering Family Challenge. Admin at `{API}/admin`. |
| Content contract | `contracts/content` | JSON Schemas and rules generated from the types in `lib/*.ts`; both sides enforce them. |
| Video store | `services/video-store` | A separate product, deliberately outside the PHP backend: video sales with Paystack checkout, its own database, deployed as a Cloudflare Worker. The site only links to it. See its [README](services/video-store/README.md). |

Every page reads its copy from the API at build time when it passes the
site's gates (`scripts/verify-*.mjs`), falls back to `lib/*.ts` otherwise,
and refreshes in the browser when an editor publishes a change. See
[services/api/docs/content-and-admin.md](services/api/docs/content-and-admin.md).

### Run it locally

```bash
npm install
cd services/api && composer install && php artisan migrate && php artisan okhub:content-import && php artisan serve
# in another shell, from the repo root
NEXT_PUBLIC_PHP_API_URL=http://127.0.0.1:8000 npm run dev
```

### Scripts

- `npm run dev`: local development server
- `npm run build`: sync content from the API, `next build` to `out/`, then every gate
- `npm test`: the gate tests (deterministic, offline)
- `npm run content:contract`: regenerate the content contract after changing a type in `lib/`
- `npm run lint`: ESLint

### Design

Industrial clarity: paper and ink, hairline rules, gold only on the primary
button. The rules are in [docs/design/industrial-clarity.md](docs/design/industrial-clarity.md)
and `npm run verify:design` (part of the build) enforces them; `npm run
verify:theme` checks nothing is invisible in light or dark mode.

### Contact Details

Every phone number, email address, location and bank detail on the site comes
from `lib/contact.ts`. Nothing else may hardcode one — `npm run verify:contact`
(also part of `npm run build`) fails the build on a second copy.

| | |
| --- | --- |
| Email | info@okhubtech.com |
| Phone / WhatsApp | +234 906 995 8990 (one number for both) |
| Location | Mokola, Ibadan, Oyo State, Nigeria |
| Bank transfer | OKHUB TECHNOLOGY · Paystack MFB · 0102106463 |

The site previously shipped four conflicting answers, including six mailboxes on
`okhub.tech` — a domain OKHub does not own, so every one of them bounced — and a
second phone number nobody answers. Change a detail in `lib/contact.ts` and every
surface follows.

### Deployment

See [docs/deployment.md](docs/deployment.md): build with
`NEXT_PUBLIC_PHP_API_URL=https://<api-host> CONTENT_REQUIRE_API=1 npm run build`
and upload `out/`; deploy `services/api` on its own.
