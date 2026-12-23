import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Hammer, Ruler, ShieldCheck, Users, Wrench, Cpu } from "lucide-react";

import EfcLive from "@/components/efc/EfcLive";
import RubricBars from "@/components/efc/RubricBars";
import JsonLd from "@/components/JsonLd";
import FamilyAssembly from "@/components/motion/FamilyAssembly";
import Reveal from "@/components/motion/Reveal";
import RegistrationBand from "@/components/registration/RegistrationBand";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import { getContent } from "@/lib/content";
import {
  AWARD_NOTES,
  AWARDS,
  CADRES,
  CHARTER,
  DEFAULT_RULES,
  EFC_NAME,
  EFC_TAGLINE,
  FAQS,
  MILESTONES,
  PHASES,
  PRIZE_GATES,
  programmesFor,
  RUBRIC,
} from "@/lib/efc";
import { bootcampRegistration } from "@/lib/registration";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/efc",
  title: "Engineering Family Challenge",
  description:
    "A team competition for Nigerian engineering, technology, technician and craft students. One of each per team, one working solution to a real problem.",
  ogSlug: "efc",
  ogAlt: "Engineering Family Challenge: one engineer, technologist, technician and craftsman per team",
});

// Industrial clarity (docs/design/industrial-clarity.md): hairlines, ink, gold only on the primary button.
const card = "h-full rounded-xl border border-[#d6d6d1] bg-white p-7 sm:p-8 dark:border-white/10 dark:bg-[#141414]";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
const ink = "text-[#0e0e0e] dark:text-white";
const body = "text-black/70 dark:text-white/70";
const muted = "text-black/50 dark:text-white/50";
const rule = "border-[#d6d6d1] dark:border-white/10";
const h3 = `font-display text-2xl font-semibold tracking-[-0.02em] ${ink}`;
const icon = "h-5 w-5 text-black/60 dark:text-white/60";
const num = (i: number) => String(i + 1).padStart(2, "0");

/** The enrolling bootcamp cohort, for the younger students' cross-link at the foot of the page. */
const cohort = bootcampRegistration(getContent("bootcamp").data);

const CADRE_ICONS = { engineer: Ruler, technologist: Cpu, technician: Wrench, craftsman: Hammer } as const;

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const eventJsonLd = {
  "@context": "https://schema.org",
  "@type": "EventSeries",
  name: `${EFC_NAME} (EFC Nigeria)`,
  description: "A team competition for students of the four engineering cadres: engineer, technologist, technician and craftsman.",
  url: `${SITE_URL}/efc`,
  organizer: { "@type": "Organization", name: "OKHub Technology", url: SITE_URL },
  location: { "@type": "Place", name: "OKHub Ibadan", address: { "@type": "PostalAddress", addressLocality: "Ibadan", addressRegion: "Oyo", addressCountry: "NG" } },
};

export default function EfcPage() {
  return (
    <div className="pb-8">
      <JsonLd data={faqJsonLd} />
      <JsonLd data={eventJsonLd} />

      <PageHero
        eyebrow="EFC Nigeria · For students"
        title={EFC_NAME}
        intro={
          <>
            <p className={`font-display text-2xl font-semibold tracking-[-0.02em] ${ink}`}>{EFC_TAGLINE}</p>
            <p className="mt-5">
              Engineering is not the work of engineers alone. Every team in this competition has one engineering student, one
              technologist, one technician and one craftsman, from different institutions. Together they build one working
              solution to a real problem, and they own it together.
            </p>
          </>
        }
        actions={
          <>
            <Link href="/efc/register/" className="btn-primary">
              Register as a student <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/efc/dashboard/" className="btn-secondary">
              Student dashboard
            </Link>
            <a href="#how-it-works" className="btn-secondary">
              How it works
            </a>
          </>
        }
        aside={<FamilyAssembly className="mx-auto w-full max-w-lg" />}
      >
        <div className="mt-12">
          <EfcLive />
        </div>
      </PageHero>

      {/* ------------------------------------------------------------ cadres */}
      <section className="container-default section-shell" aria-labelledby="cadres">
        <Reveal>
          <SectionHeader
            id="cadres"
            eyebrow="One team, four seats"
            title="Which seat is yours?"
            intro="Your programme decides your seat. No seat ranks above another: each owns a part of the work, and the solution does not work without all four."
          />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {CADRES.map((c, i) => {
            const Icon = CADRE_ICONS[c.key];
            return (
              <Reveal key={c.key} delay={(i % 2) * 0.08} className="h-full">
                <article className={card}>
                  <div className="flex items-center justify-between gap-4">
                    <p className={`flex items-center gap-2 ${eyebrow}`}>
                      <Icon className={icon} aria-hidden /> Seat {num(i)}
                    </p>
                  </div>
                  <h3 className={`mt-4 ${h3} sm:text-3xl`}>{c.label}</h3>
                  <p className={`mt-1 text-base font-medium ${ink}`}>{c.responsibility}</p>
                  <p className={`mt-3 text-base ${body}`}>{c.owns}</p>
                  <p className={`mt-6 ${eyebrow}`}>Who enters</p>
                  <p className={`mt-2 text-base ${body}`}>{c.learning}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {programmesFor(c.key).map((p) => (
                      <li key={p.key} className={`rounded-full border px-3 py-1 text-sm text-black/75 dark:text-white/75 ${rule}`}>
                        {p.label}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className={`mt-8 max-w-3xl text-base ${body}`}>
          Open to students aged {DEFAULT_RULES.min_age} to {DEFAULT_RULES.max_age} who are enrolled now, finished in the
          last 12 months, or are registered apprentices. Under {DEFAULT_RULES.guardian_consent_under}s enter with a parent
          or guardian&apos;s consent. Entry is free.
        </p>
      </section>

      {/* ------------------------------------------------------- how it works */}
      <section id="how-it-works" className="container-default section-shell scroll-mt-28" aria-labelledby="how">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionHeader id="how" eyebrow="How it works" title="From registration to a working machine" />
          </Reveal>
          <ol className={`border-b lg:col-span-8 ${rule}`}>
            {PHASES.map((p, i) => (
              <Reveal as="li" key={p.key} delay={i * 0.05} className={`grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 border-t py-7 sm:grid-cols-[4rem_1fr_auto] ${rule}`}>
                <span className={`text-sm tabular-nums ${muted}`}>{num(i)}</span>
                <div>
                  <h3 className={`${h3} sm:text-3xl`}>{p.title}</h3>
                  <p className={`mt-2 max-w-xl text-base ${body}`}>{p.summary}</p>
                </div>
                {p.length ? <span className={`col-start-2 mt-3 text-sm sm:col-start-3 sm:mt-0 ${muted}`}>{p.length}</span> : <span aria-hidden />}
              </Reveal>
            ))}
          </ol>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <Reveal className="h-full">
            <div className={card}>
              <Users className={icon} aria-hidden />
              <h3 className={`mt-4 ${h3}`}>Forming a team</h3>
              <ul className={`mt-4 list-disc space-y-2 pl-5 text-base ${body}`}>
                <li>Create a team and share its invite code, or join one with a code.</li>
                <li>No team? Join the matching pool. Organisers form balanced teams with the scarcest seat placed first.</li>
                <li>Members come from at least {DEFAULT_RULES.min_distinct_institutions} different institutions and build at the same hub.</li>
                <li>A team competes once all four members are verified and have signed the team charter.</li>
              </ul>
            </div>
          </Reveal>
          <Reveal className="h-full" delay={0.08}>
            <div className={card}>
              <BadgeCheck className={icon} aria-hidden />
              <h3 className={`mt-4 ${h3}`}>No passengers</h3>
              <ul className={`mt-4 list-disc space-y-2 pl-5 text-base ${body}`}>
                <li>Every member logs their own work with evidence. A teammate verifies it. Nobody verifies their own.</li>
                <li>Each member needs at least {DEFAULT_RULES.min_verified_contributions} verified contributions.</li>
                <li>On demo day every member explains and demonstrates their own part to the judges.</li>
                <li>Half the collaboration score is measured from how evenly the verified work is shared.</li>
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-14">
          <h3 className={h3}>Build-phase milestones</h3>
          <ol className="relative mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <span aria-hidden className={`absolute left-0 right-0 top-[0.45rem] hidden border-t lg:block ${rule}`} />
            {MILESTONES.map((m) => (
              <li key={m.key} className="relative">
                <span aria-hidden className="relative block h-4 w-4 rounded-full border-2 border-[#0e0e0e] bg-[#f7f7f5] dark:border-white dark:bg-[#0b0b0b]" />
                <p className={`mt-4 ${eyebrow}`}>Week {m.week}</p>
                <p className={`mt-1 text-lg font-medium ${ink}`}>{m.title}</p>
              </li>
            ))}
          </ol>
          <p className={`mt-6 text-base ${body}`}>Each milestone names what every cadre brings to it. Organisers review each one.</p>
        </Reveal>
      </section>

      {/* ------------------------------------------------------------ judging */}
      <section className="container-default section-shell" aria-labelledby="judging">
        <Reveal>
          <SectionHeader id="judging" eyebrow="Judging" title="A simple machine that works beats a beautiful one that does not" />
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <RubricBars rubric={RUBRIC} />
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <div className={card}>
              <ShieldCheck className={icon} aria-hidden />
              <h3 className={`mt-4 ${h3}`}>To win a prize, a team must clear all of these</h3>
              <ul className={`mt-4 list-disc space-y-2 pl-5 text-base ${body}`}>
                {PRIZE_GATES.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <p className={`mt-5 text-base ${body}`}>
                At least {DEFAULT_RULES.min_judges_per_team} judges score every team. A judge never scores a team with a
                member from their own institution.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------- awards */}
      <section className="container-default section-shell" aria-labelledby="awards">
        <Reveal>
          <SectionHeader id="awards" eyebrow="Recognition" title="Equal recognition for all four" />
        </Reveal>
        <ul className={`mt-12 border-b ${rule}`}>
          {[
            { title: `${AWARDS.first_place}, ${AWARDS.second_place}, ${AWARDS.third_place}`, note: AWARD_NOTES.first_place },
            { title: AWARDS.engineering_family, note: AWARD_NOTES.engineering_family },
            { title: AWARDS.best_local_content, note: AWARD_NOTES.best_local_content },
            { title: "Outstanding Engineer, Technologist, Technician and Craftsman", note: AWARD_NOTES.outstanding_engineer },
          ].map((a, i) => (
            <Reveal as="li" key={a.title} delay={i * 0.05} className={`grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 border-t py-7 sm:grid-cols-[4rem_1fr] lg:grid-cols-[4rem_5fr_6fr] ${rule}`}>
              <span className={`text-sm tabular-nums ${muted}`}>{num(i)}</span>
              <h3 className={`${h3}`}>{a.title}</h3>
              <p className={`col-start-2 mt-2 text-base lg:col-start-3 lg:mt-0 ${body}`}>{a.note}</p>
            </Reveal>
          ))}
        </ul>
        <p className={`mt-8 max-w-3xl text-base ${body}`}>
          A team award goes to all four members as four identical certificates. Every member of a competing team gets a
          certificate with a code any employer can{" "}
          <Link href="/efc/verify/" className={`font-medium underline underline-offset-4 ${ink}`}>
            check online
          </Link>
          .
        </p>
      </section>

      {/* ------------------------------------------------- charter and FAQ */}
      <section className="container-default section-shell" aria-labelledby="charter">
        <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className={eyebrow}>The team charter</p>
            <h2 id="charter" className={`mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] ${ink}`}>
              Every member signs it
            </h2>
            <ol className={`mt-8 border-b ${rule}`}>
              {CHARTER.map((t, i) => (
                <li key={t} className={`grid grid-cols-[2.5rem_1fr] gap-x-4 border-t py-4 text-base ${rule} ${body}`}>
                  <span className={`text-sm tabular-nums ${muted}`}>{num(i)}</span>
                  {t}
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="lg:col-span-7" delay={0.08}>
            <p className={eyebrow}>Questions</p>
            <dl className={`mt-3 border-b ${rule}`}>
              {FAQS.map((f) => (
                <div key={f.q} className={`border-t py-6 ${rule}`}>
                  <dt className={`font-display text-xl font-semibold tracking-[-0.02em] ${ink}`}>{f.q}</dt>
                  <dd className={`mt-2 text-base ${body}`}>{f.a}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------- younger students: the bootcamp */}
      <RegistrationBand
        bootcamp={cohort}
        except="efc"
        id="younger"
        eyebrowText={`Ages ${cohort.ageRange}`}
        title="Too young for the challenge? Start with the bootcamp."
      />

      <CtaPanel
        title="Bring your skill to the family"
        body="Register on your own. If you do not have a team, we will place you in one."
        actions={
          <>
            <Link href="/efc/register/" className="btn-primary">
              Register <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/efc/judge/" className="btn-secondary">
              Judges sign in
            </Link>
          </>
        }
      />
    </div>
  );
}
