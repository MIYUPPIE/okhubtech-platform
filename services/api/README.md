# OKHub Laravel API

Independent PHP backend for OKHub's public website.

## Requirements

- PHP 8.2+
- PHP extensions: mbstring, pdo_sqlite or pdo_mysql, xml, dom, xmlwriter
- Composer 2

## Setup

```bash
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

SQLite local setup:

```bash
mkdir -p database
touch database/database.sqlite
DB_CONNECTION=sqlite php artisan migrate
```

Set `CORS_ALLOWED_ORIGINS` to the deployed Next.js origins, separated by commas.

## Site content

Every editable page section, the home page included, is a content
collection managed in the Filament admin at `/admin` and served by
`GET /api/v1/content/{collection}`. See
[docs/content-and-admin.md](docs/content-and-admin.md).

## API

- `GET /api/v1/health`
- `GET /api/v1/content` and `GET /api/v1/content/{collection}`
- `POST /api/v1/contact`
- `POST /api/v1/newsletter`
- `POST /api/v1/nfc-orders`: NFC card orders with their PDF, stored and sent
  to OKHub's WhatsApp. Contract, env vars (`WHATSAPP_TOKEN`,
  `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ORDER_TO`) and the one-time WhatsApp
  setup: [docs/nfc-orders.md](docs/nfc-orders.md)
- `/api/v1/efc/*`: Engineering Family Challenge (below)

The contact and newsletter endpoints are validation and rate-limit protected.

## Engineering Family Challenge

Team competition for students of the four engineering cadres. Rules and design: [`docs/engineering-family-challenge.md`](../../docs/engineering-family-challenge.md). Rule constants: `config/efc.php`. Domain logic: `app/Efc/` (the eligibility, matching and scoring classes are pure and unit-tested).

Setup:

```bash
# .env
EFC_ADMIN_TOKEN=<long random string>

php artisan migrate
php artisan db:seed --class=EfcPilotSeeder   # EFC 2027 pilot, as a draft
```

Three bearer tokens:
- **Organisers** use `EFC_ADMIN_TOKEN`.
- **Students** get a token once, at registration. Organisers can reissue it.
- **Judges** get a token once, when an organiser adds them.

The website pages are listed in the rulebook, section 12. The site calls this API from the browser, so `CORS_ALLOWED_ORIGINS` must include the site's origin.

Only SHA-256 hashes are stored. Rule violations return `422` with a stable `rule` code, for example `{"message": "...", "rule": "cadre_taken"}`.

Public:

| Method | Path | |
|---|---|---|
| GET | `/api/v1/efc/editions/current` | Latest public edition: rules, programmes, hubs, challenges, rubric, milestones, most-needed cadres |
| GET | `/api/v1/efc/editions/{slug}` | Same, by slug |
| POST | `/api/v1/efc/editions/{slug}/register` | Register a student. Returns `access_token` once |
| GET | `/api/v1/efc/editions/{slug}/results` | Awards and standings, after publishing |
| GET | `/api/v1/efc/certificates/{code}` | Verify a certificate |

Student (`Authorization: Bearer efcp_...`):

| Method | Path | |
|---|---|---|
| GET | `/api/v1/efc/me` | Profile, team, `next_steps` checklist, certificates |
| POST | `/api/v1/efc/me/charter` | `{"accept": true}` |
| PUT | `/api/v1/efc/me/matching` | `{"opt_in": true}` enter the matching pool |
| POST | `/api/v1/efc/teams` | Create a team: `{"name", "challenge_id"?}` |
| POST | `/api/v1/efc/teams/join` | `{"invite_code"}` |
| POST | `/api/v1/efc/team/leave` | |
| GET, PATCH | `/api/v1/efc/team` | View or rename the team |
| GET, POST | `/api/v1/efc/team/contributions` | List or log work |
| POST | `/api/v1/efc/team/contributions/{id}/verify` | Verify a teammate's work |
| PUT | `/api/v1/efc/team/milestones/{key}` | `{"evidence_url", "notes"?}` |
| PUT | `/api/v1/efc/team/final` | Final submission |

Judge (`Authorization: Bearer efcj_...`):

| Method | Path | |
|---|---|---|
| GET | `/api/v1/efc/judge/teams` | Competing teams, with conflict-of-interest flags |
| PUT | `/api/v1/efc/judge/teams/{id}/score` | Six criteria 0-10, `safety_concern`, `notes` |
| PUT | `/api/v1/efc/judge/teams/{id}/vivas` | `{"vivas": [{"participant_id", "score"}]}` |

Organiser (`Authorization: Bearer $EFC_ADMIN_TOKEN`), all under `/api/v1/efc/admin`:

| Method | Path | |
|---|---|---|
| GET, POST | `/editions` | List or create (copies default rules, rubric and milestones) |
| GET, PATCH | `/editions/{slug}` | Rules lock once team formation starts |
| POST | `/editions/{slug}/status` | `{"status"}`: one step at a time |
| POST, PATCH | `/editions/{slug}/challenges[/{id}]` | |
| POST, PATCH | `/editions/{slug}/hubs[/{id}]` | |
| GET | `/editions/{slug}/participants` | Filters: `cadre`, `verification_status`, `hub_id`, `unassigned` |
| GET | `/editions/{slug}/teams` | Every team with its blockers |
| POST | `/editions/{slug}/matching` | `{"dry_run": true}` by default |
| GET, POST | `/editions/{slug}/judges` | Add a judge (returns token once) or view progress |
| GET | `/editions/{slug}/standings` | Live standings with eligibility reasons |
| POST | `/editions/{slug}/publish` | Awards, certificates, status `completed` |
| GET | `/editions/{slug}/stats` | Outcome metrics |
| PATCH | `/participants/{id}/verification` | `{"verification_status", "note"}` |
| POST | `/participants/{id}/token`, `/judges/{id}/token` | Reissue a lost token |
| GET | `/teams/{id}` | Team with its contribution log |
| POST | `/teams/{id}/replace-member` | `{"outgoing_participant_id", "replacement_participant_id"?}` |
| PUT | `/teams/{id}/milestones/{key}/review` | `{"review_status": "accepted" or "revision_requested", "note"}` |
| PUT | `/teams/{id}/demo` | `{"working_demo": bool}` live test result |
| PUT | `/teams/{id}/safety` | `{"safety_cleared": bool}` |
| PUT | `/teams/{id}/status` | `{"status": "withdrawn" or "disqualified", "reason"}` |
| PUT | `/teams/{id}/incubation` | `{"selected": bool}` |
| DELETE | `/contributions/{id}` | Remove a false log entry |

## Tests

```bash
php artisan test
```

The EFC suites are in `tests/Unit/Efc` (pure rules) and `tests/Feature/Efc`. `CompetitionLifecycleTest` runs a whole edition through the HTTP API, from setup to certificates.
