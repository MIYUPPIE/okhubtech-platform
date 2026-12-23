# Design direction: Industrial clarity

Chosen by Olayemi on 2026-12-23, out of three directions mocked up with real
OKHub copy (canvas: "OKHub redesign: three directions"). It replaced a look
that read as cluttered: cream hero boxes, walls of small bordered cards,
12px text, gold everywhere, glows and orbiting borders.

The idea: a calm, engineered page that a school head, an estate manager or a
CTO trusts in ten seconds. Large type, plenty of air, real photos, and gold
used once per screen for the thing we want them to do.

`scripts/verify-design.mjs` enforces the mechanical half of this file.

## Tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| Paper | `#f7f7f5` | `#0b0b0b` | Page ground (set on `<body>`) |
| Ink | `#0e0e0e` | `#ededea` / `white` | Headings, body text |
| Card | `white` | `#141414` | The one card surface |
| Rule | `#d6d6d1` | `white/10` | Hairlines, card borders |
| Muted text | `black/55`-`black/70` | `white/55`-`white/70` | Eyebrows, secondary copy |
| Gold | `--gold-primary` `#f2b705` | same | **Solid fill on the primary button only.** Optional: one small solid badge (a price saving, "New"). Never a tint, never text. |
| Gold text | `text-gold-ink` | | Avoid. Allowed for a single inline link accent if needed. |

Fonts: **Inter** for text (`font-sans`, the default), **Inter Tight** for
headings (`font-display`). Both self-hosted from `@fontsource-variable` via
`next/font/local` in `app/layout.tsx`.

## Type

| Role | Class |
|---|---|
| Page h1 | Use `PageHero` (clamp 2.6rem to 4.75rem, tracking -0.04em) |
| Section h2 | Use `SectionHeader` (clamp 1.9rem to 2.75rem) |
| h3 / card title | `font-display text-2xl font-semibold tracking-[-0.02em]` (list rows: `text-2xl sm:text-3xl`) |
| Body | `text-base` (17px) or `text-lg` (19px) for intros |
| Card body | `text-base` preferred, `text-sm` (15px) at the smallest |
| Eyebrow / label | `text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55` |
| Never | `text-[10px]`, `text-[11px]`, `text-[0.7rem]`: nothing under 13px |

The Tailwind scale is raised one step in `globals.css` (`text-xs` 13px,
`text-sm` 15px, `text-base` 17px).

## Layout

- Container: `container-default` (1280px max, 24px / 40px gutters).
  Sections: `section-shell` (6rem top and bottom).
- Think in a 12-column grid (`lg:grid-cols-12 gap-6`): a heading in 4
  columns beside content in 8 is the house pattern for a section.
- **Lists of services, tracks, steps, modules: numbered rows, not card
  grids.** A row is `grid grid-cols-[3.5rem_1fr] sm:grid-cols-[4rem_1fr_auto]
  items-baseline gap-x-6 border-t border-[#d6d6d1] py-7 dark:border-white/10`,
  last row also `border-b`. Number in `text-sm text-black/50`, title in
  `font-display text-2xl sm:text-3xl font-semibold`, one line of detail or an
  arrow on the right.
- **Cards are for things with a picture or a price:** products, kits,
  portfolio projects, videos. Card = `SpotlightCard` (white, hairline,
  `rounded-xl`, no shadow). Grids of 2 or 3 columns, never 4 tiny ones.
- Photos: wide, `rounded-lg` or square-cornered, `object-cover`. No frames,
  no tilted stacks, no moving borders.
- Corners: `rounded-xl` (10px) for cards and media, `rounded-full` for
  pills and buttons. Nothing larger.
- Icons: lucide, stroke, `h-5 w-5 text-black/60 dark:text-white/60`. No
  tinted icon squares.
- Chips/tags: `rounded-full border border-[#d6d6d1] px-3 py-1 text-sm`,
  used sparingly.

## Components

- `components/site/PageHero`: open hero, eyebrow, h1, intro, actions,
  optional `aside` (photo or video). No box.
- `components/site/SectionHeader`: eyebrow, h2, intro, action.
- `components/site/SpotlightCard`: the card.
- `components/site/CtaPanel`: the closing near-black panel; secondary
  buttons inside it turn light automatically.
- Buttons: `btn-primary` (solid gold pill, one per view), `btn-secondary`
  (ink outline pill). The header's "Talk to us" is an ink pill, so gold
  stays free for the page's own primary action.

## Motion

Added 2026-12-23 with the registration band. Motion explains a thing; it is
never a border, glow or background effect. All of it is framer-motion
(already a dependency) and lives in `components/motion/`:

- `Reveal`: a section fades and lifts in the first time it scrolls into
  view. Server HTML is fully visible; only content that starts below the
  fold is hidden, after hydration. Use it on section headers, rows and cards.
- `DroneFlight`: the 4IR Bootcamp drone flying its gate course. Shown only
  while the bootcamp plan has a drone week (`droneWeek` in lib/registration.ts).
- `FamilyAssembly`: the EFC's four seats joining one machine.
- `components/efc/RubricBars`: judging weights drawn as bars.

Rules: every animation pauses off screen and stands still under
`prefers-reduced-motion`; nothing a reader needs is only in the motion
(labels are real text, figures are in the markup); never render a different
element on the server and the client because of the motion setting (React
hydration error #418), only change its animation.

The EFC app (`app/efc`, `components/efc`) is in the gate's scope from
2026-12-23; only the NFC card designer and the 3D office are exempt.

## Do not

- Cream or beige panels, gradient grounds, glows, `shadow-2xl`.
- Gold washes (`bg-gold-primary/10`), gold borders, gold icon chips.
- Four-column grids of small cards with 13px text.
- Moving or animated borders, spotlight effects, grid-paper backgrounds.
  (`.moving-border`, `.spotlight-glow`, `.hero-grid` still compile but are
  neutralised in `globals.css`; new markup should not use them.)
- New copy. Restyling never changes words, data, links, ids or JSON-LD.
