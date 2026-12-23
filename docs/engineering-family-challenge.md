# Engineering Family Challenge (EFC Nigeria)

**One Problem. Different Skills. One Solution.**

A team competition for students learning one of the four cadres of the engineering family: engineer, technologist, technician and craftsman. Each team has one of each, from different institutions. The team builds one working solution to a real problem and shares ownership of it equally.

This document is the rulebook and the design. The PHP API in `services/api` enforces every rule here (config: `services/api/config/efc.php`).

## 1. Who can enter

Students currently learning one of the four fields, people who finished within the last 12 months, or registered apprentices (craftsman only). Age 15 to 35 on the day building starts. Anyone under 18 needs a parent or guardian's name, phone number and consent.

A student's **programme decides their cadre**, so nobody can enter under a cadre they are not training for:

| Cadre | Programmes | Where |
|---|---|---|
| Engineer | B.Eng / B.Sc Engineering | University |
| Technologist | HND, B.Tech | Polytechnic, monotechnic, university |
| Technician | ND | Polytechnic, monotechnic |
| Craftsman | NTC, ANTC, NSQ, Trade Test, registered apprenticeship | Technical college, VEI, skills centre, workshop |

Every registration uploads proof of study (student ID, admission letter, NABTEB slip or apprenticeship letter). Organisers verify it before the student can count towards a confirmed team.

## 2. Team rules

- Exactly four members: one engineer, one technologist, one technician, one craftsman. The database enforces one seat per cadre.
- Members come from **at least 2 different institutions** (configurable per edition). "The Polytechnic, Ibadan" and "the polytechnic ibadan" count as the same institution.
- All four build at the **same hub**, because the team has to meet to fabricate.
- No cadre leads. The team has a contact person only for logistics.
- Every member signs the **team charter**: equal partnership, equal shared ownership of the innovation, honest logging, everyone explains their own work, hub safety rules.

A team is **confirmed** (competing) only when all four seats are filled, all four are verified, all four signed the charter, and the institution rule is met. Until then it is **forming**, and the API tells the team exactly what is missing.

## 3. The edition lifecycle

| Phase | Weeks | What happens |
|---|---|---|
| Draft | - | Organisers set dates, hubs, challenge and budget cap. Hidden from the public. |
| Registration | 3-4 | Students register, get verified, sign the charter. They create a team, join one with an invite code, or enter the matching pool. The public page shows which cadre is most needed. |
| Team formation | 1 | Registration closes. Organisers run matching for the pool. Teams finish signing. |
| Building | 6 | Rosters lock. Any team not confirmed is marked **incomplete** and stops competing. Teams log work, pass four milestones and make a final submission. |
| Judging | demo day + finale | Live working test, judges' scores, individual vivas. |
| Completed | - | Results published, awards and certificates issued. One-way. |

Organisers move the edition one step at a time. Registration can be reopened from team formation. Nothing moves backwards once building starts, and an edition completes only by publishing results.

## 4. Forming teams

**Self-formed.** One student creates a team and shares an 8-character invite code. Others join their open cadre seat.

**Matching pool.** Students without a team opt in. During team formation, organisers run a dry run, check it, then run it for real. For each hub, deterministically:

1. Place the scarcest cadre first, so it is never stranded (usually craftsmen).
2. Give each remaining seat to the earliest-registered student whose institution is least represented on the team so far.
3. Stop when a cadre runs out, the hub is full, or the next team cannot meet the institution rule.

The same pool always produces the same teams. Matched teams take the challenge most of their members preferred. Unmatched students stay on the waiting list, which organisers use to replace dropouts with the next waiting student of the same cadre at the same hub.

## 5. The build phase

### Contribution log: no passengers

Every member logs their own work: category, description, evidence link (photo, video, drawing, code), hours (max 12 per entry), date. **A teammate must verify each entry. Nobody verifies their own.** Organisers can remove false entries.

Each member needs **at least 3 verified contributions** for the team to be eligible for a prize.

### Milestones

All four are required. Organisers review each one and accept it or ask for a revision. Each milestone names what every cadre brings, so no one sits out:

| Week | Milestone | Engineer | Technologist | Technician | Craftsman |
|---|---|---|---|---|---|
| 2 | Concept and design review | Sketches, key calculations, system diagram | Control and sensing architecture | Installation approach, test plan | Fabrication method, materials |
| 3 | Bill of materials and build plan | Final drawings, safety assessment | Integration plan, software outline | Wiring diagram, test procedures | Cut list, jigs, schedule |
| 5 | Mid-build demonstration | Design changes and why | Working subsystem | Subsystem test results | Frame or enclosure fabricated |
| 7 | Functional test log | Results against targets | Integration test results | Calibration, safety checklist | Finish, fit, durability |

### Final submission

Summary, bill-of-materials cost in naira, percentage of local content, demo video, optional code repository.

## 6. Demo day and judging

1. **Live working test.** Organisers record whether the prototype works on the problem, live. No working demo, no podium.
2. **Rubric.** At least 3 judges score every team 0 to 10 on each criterion:

| Criterion | Weight |
|---|---|
| Practical functionality | 25% |
| Problem-solving and innovation | 20% |
| Technical quality and safety | 15% |
| Collaboration across the four cadres | 20% |
| Affordability and local content | 10% |
| Scalability and commercial potential | 10% |

3. **Collaboration is half judged, half measured.** Half is the judges' score. Half is the **balance index**: 4 times the smallest member's share of the team's verified hours, capped at 1. Four equal shares score 1. If the craftsman did 10% of the work, the index is 0.4. A team is only as strong as its least-included member.
4. **Individual viva.** Every member explains and demonstrates their own contribution to the judges, scored 0 to 10. Each member must average at least **5.0**.
5. **Safety.** Any judge can flag a safety concern. The team cannot win a prize until organisers inspect it and clear the flag.
6. **Conflict of interest.** A judge cannot score a team that has a member from the judge's own institution.

Total = sum of (weight x criterion score / 10), out of 100. Ties go to higher functionality, then collaboration, then affordability, then earlier final submission.

## 7. Prize gates

A team ranks for prizes only if **all** of these hold. Otherwise it still gets a score and is told exactly why it is not eligible:

- enough judges' scores
- final submission made
- every milestone accepted
- prototype passed the live working test
- no uncleared safety flag
- bill of materials within the challenge budget cap
- every member has at least 3 verified contributions
- every member passed their viva

This is how a simple machine that works beats a beautiful one that does not, and how a team where one person did everything cannot win.

## 8. Awards and certificates

| Award | Who |
|---|---|
| First, Second, Third Place | Top three eligible teams |
| **Engineering Family Award** | Eligible team with the best collaboration score (then balance index) |
| Best Affordability and Local Content | Eligible team with the best affordability score |
| Outstanding Engineer / Technologist / Technician / Craftsman | Best viva in each cadre, among students who met the individual bar on teams whose prototype worked |

The four cadre awards give craftsmen, technicians and technologists the same visibility in front of industry as engineers.

**Equal recognition.** A team award is issued to all four members as four identical certificates. Every member of a competing team gets a participation certificate. Members of teams whose prototype worked get a completion certificate. Every certificate has a public verification code (for example `EFC27-ABCD-EFGH`) that employers can check. The two digits are the competition's year, taken from the finale date, then demo day, then build start, and only if none is set, the year results are published.

## 9. After the competition

Organisers mark teams for incubation at the Engineering Family Innovation Hub: prototype development, industry mentors, commercialisation. Because ownership is shared in equal parts from day one, all four members stay in the venture.

## 10. How we know it is working

The organiser stats endpoint reports what this initiative is trying to change:

- registrations by cadre: are craftsmen and technicians actually turning up?
- share of verified students who end up on a confirmed team
- average number of institutions per confirmed team
- verified contributions and hours, and milestone pass rates
- teams formed by students against teams formed by matching

Every state change is recorded in an activity log and in the application log.

## 11. Pilot edition

`php artisan db:seed --class=EfcPilotSeeder` creates **EFC 2027 (Pilot)** as a draft: one hub (OKHub Ibadan, 20 teams, so 80 students) and one challenge, *Intelligent manufacturing for small industries*. This answers the three open strategic questions:

1. **Scope:** Ibadan-based pilot. More hubs (Lagos, Abuja, others) are added as rows. Nothing else changes.
2. **Who:** students learning one of the four fields, aged 15 to 35, with guardian consent under 18.
3. **Challenge:** one common problem for the pilot. The model already supports several challenges per edition and sponsor-provided problems.

**Decide before opening registration:**

- dates for each phase
- the challenge budget cap in naira (left empty in the seed; the affordability gate only applies once it is set)
- judges and their affiliations
- the partner small factory that provides the real production problem
- `EFC_ADMIN_TOKEN` on the server

## 12. The website

The competition runs on six pages of the static site. Every page talks to the PHP API from the browser.

| Page | Who | What |
|---|---|---|
| `/efc/` | Public, indexed | The rules, the four seats, the rubric, the prize gates and FAQ. A live strip shows the current edition: phase, dates, registrations by cadre with the most-needed seat, hubs, and the results once published. |
| `/efc/register/` | Students, indexed | Registration. The seat decides which programmes and institution types are offered. Guardian consent appears for anyone under 18 at build start. The access token is shown once and saved in that browser. |
| `/efc/dashboard/` | Students, noindex | Charter, create or join a team, matching opt-in, teammates' contacts, team balance, work log and teammate verification, milestones, final submission, certificates. |
| `/efc/judge/` | Judges, noindex | Teams to score, with conflicts of interest blocked. Rubric sliders and a viva mark per member. A judge's earlier marks are loaded back in when they return. |
| `/efc/organiser/` | Organisers, noindex | Editions, status moves, setup (dates, rules, hubs, challenges), participant verification, teams (demo result, safety, milestones, replacements, false work entries), matching, judges, standings and publishing. The organiser token is kept for the browser tab only. |
| `/efc/verify/?code=` | Employers, noindex | Certificate check. |

**Deploying.** Build the site with `NEXT_PUBLIC_PHP_API_URL` set to the API's public URL, and add the site's origin to the API's `CORS_ALLOWED_ORIGINS`.

**Checks.** `npm run verify:efc` (part of `npm run build`) fails the build when a rule stated on the page (cadres, programmes, rubric weights, milestones, thresholds, awards, charter) differs from `services/api/config/efc.php`, when the client calls a route the API does not serve, or when an API route has no screen. `scripts/e2e-efc.mjs` drives the whole competition in a real browser against a throwaway database; its header lists the setup.
