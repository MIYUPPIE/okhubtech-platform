# Registration: the 4IR Bootcamp cohort and the Engineering Family Challenge

Asked for on 2026-12-23: registration for the cohort and the competition
must be visible on the home page and the pages around it. The cohort meets
12pm to 3pm and now flies drones.

## Where it shows

| Place | What | Built by |
|---|---|---|
| Every page, above the header | A dark bar: "4IR Bootcamp 2027 cohort now enrolling, 12pm to 3pm · Apply" and "Engineering Family Challenge registration open / opens soon". A phone rotates the two every 5s. A programme's own pages drop their own half. | `components/registration/AnnouncementBar.tsx`, data from `app/layout.tsx` |
| Home, right after the hero (`#register`) | Two cards: the bootcamp (drone animation, hours, days, tuition, Apply button) and the challenge (team animation, live status, register or rules link). | `components/registration/RegistrationBand.tsx` |
| /schools, before the closing panel (`#register`) | The same band, "For your students". | same |
| /bootcamp | Hours and days under the hero figures; a drone block after the curriculum (`#drones`); am/pm times and session hours in the timetable; the challenge card before the closing panel (`#competition`). | `app/bootcamp/page.tsx`, `components/bootcamp/Cohort.tsx` |
| /efc | The bootcamp card for younger students (`#younger`). | `app/efc/page.tsx` |

## Where the facts come from

Nothing in the band or the bar is typed twice.

- **Bootcamp**: name, intake, ages, tuition, days and hours are read from the
  "bootcamp" content document (admin: Site content > Bootcamp page) by
  `bootcampRegistration()` in `lib/registration.ts`. Hours are the first
  start and last finish of each timetable (`lib/cohort-schedule.ts`). Change
  the timetable in the admin and every place follows on the next build.
- **Drones** are mentioned only while a curriculum week mentions them
  (`droneWeek()`); remove the drone week and the animation and copy go too.
- **Challenge status** is asked of the API in the browser
  (`GET /api/v1/efc/editions/current`, `lib/efc-status.ts`), once per tab,
  cached ten minutes. Only `registration_open: true` reads as open; anything
  else (no edition, API down) says "opens soon" and links to the rules, so
  nobody is sent to a form that will refuse them. An organiser opens
  registration in the organiser console (`/efc/organiser/`) and the site
  follows without a rebuild.

## Gates

- `scripts/verify-registration.mjs` (in `npm run build`): reads the export in
  `out/` and fails if the home page, /bootcamp, /schools or /efc lose their
  band, the apply button, the challenge link or the right hours.
- `scripts/verify-registration.test.mjs` (in `npm test`): the schedule maths,
  the drone rule, the open/soon rule, the header bar paths, and proof the
  export gate fails when a page loses any of the above.
- `scripts/verify-design.mjs` now covers the EFC app too.

## Production content

The live API serves the bootcamp document from its database, and the build
prefers it over `lib/bootcamp-page.ts`. On 2026-12-23 the live document was
still the original seed (9am times, no drones). After uploading the new API
release, run once, from a one-time cPanel cron job:

    php artisan okhub:content-import bootcamp --force

That replaces only the bootcamp document with the new seed
(`services/api/database/content/bootcamp.json`). Or make the same edits by
hand in the admin. Then rebuild the site.
