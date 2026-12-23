import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MessageCircle } from "lucide-react";

import LeadButton from "@/components/leads/LeadButton";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import RegistrationBand from "@/components/registration/RegistrationBand";
import { bootcampRegistration } from "@/lib/registration";
import SectionHeader from "@/components/site/SectionHeader";
import BookPanel from "@/components/schools/BookPanel";
import { FootageGrid, HeroClip } from "@/components/schools/Footage";
import { IntensiveKits, LabPackGrid } from "@/components/schools/LabPacks";
import ModuleGrid from "@/components/schools/ModuleGrid";
import { PathwayTimeline, ToolStrip } from "@/components/schools/Pathway";
import { MilestoneSteps, ProvidesColumns } from "@/components/schools/Roles";
import { HandoverSteps, TrackGrid, TrainingOptions } from "@/components/schools/Training";
import { body, rowNumber, rowTitle, subheading } from "@/components/schools/styles";
import { EMAIL } from "@/lib/contact";
import { getContent } from "@/lib/content";
import { SECONDARY_CLIPS } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { schoolsFacts } from "@/lib/programme-facts";
import { fillDeep } from "@/lib/tokens";

/**
 * The page's copy is the "schools" document (admin: Site content > Schools
 * page), pulled at build time when it passes scripts/verify-programmes.mjs, else
 * lib/schools.ts SCHOOLS. Counts and discounts in it are {tokens} filled from
 * the kits, builds and session plan the page was built with.
 */
const kits = getContent("kits");
const projects = getContent("bootcamp-projects");
const copy = fillDeep(
  getContent("schools").data,
  schoolsFacts({ cohort: getContent("bootcamp").data.cohort, projects: projects.data, kits: kits.data }),
);

export const metadata: Metadata = pageMetadata({
  path: "/schools",
  title: copy.seo.title,
  description: copy.seo.description,
  ogSlug: "schools",
  ogAlt: "Secondary school students in a computer lab during an OKHub block-programming lesson",
});

/**
 * /schools. Kit names and the student module list come from getContent() at
 * build time (the admin's last published version, or lib/ when the API was
 * down); the module list also refreshes live in the browser. The session plan,
 * the book and the packs with their totals stay in lib/schools.ts and
 * lib/kits.ts, where scripts/verify-kits.mjs checks them against the schools
 * PDF; the pathway kits are checked against the catalogue at save and build.
 */
const kitNames = Object.fromEntries(kits.data.map((k) => [k.slug, k.name]));

const PROPOSAL_SUBJECT = "Secondary school robotics partnership";
const proposalMail = `mailto:${EMAIL}?subject=${encodeURIComponent(PROPOSAL_SUBJECT)}`;

export default function SchoolsPage() {
  const [heroClip, ...moreClips] = SECONDARY_CLIPS;

  return (
    <main className="pb-16">
      {/* ---------------------------------------------------------------- hero */}
      <PageHero
        eyebrow={copy.hero.eyebrow}
        title={copy.hero.title}
        intro={<p>{copy.hero.intro}</p>}
        actions={
          <>
            <LeadButton kind="school_proposal" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> Request a proposal
            </LeadButton>
            <a href={proposalMail} className="btn-secondary">
              <Mail className="h-4 w-4" /> Email us
            </a>
          </>
        }
        aside={heroClip !== undefined ? <HeroClip clip={heroClip} /> : undefined}
      >
        <nav aria-label="On this page" className="mt-10">
          <ul className="flex flex-wrap gap-2">
            {copy.hero.onThisPage.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/75 transition hover:border-[#0e0e0e] hover:text-[#0e0e0e] dark:border-white/10 dark:text-white/75 dark:hover:border-white/50 dark:hover:text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {/* --------------------------------------------------------- three parts */}
      <section className="container-default pt-20 sm:pt-24" aria-labelledby="three-parts">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader id="three-parts" eyebrow={copy.parts.eyebrow} title={copy.parts.title} />
          </div>
          <ol className="lg:col-span-8">
            {copy.parts.items.map((p, i) => {
              const n = i + 1;
              return (
                <li
                  key={p.title}
                  className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-6 gap-y-4 border-t border-[#d6d6d1] py-7 last:border-b sm:grid-cols-[5rem_1fr_auto] dark:border-white/10"
                >
                  <span className={rowNumber}>Part {n}</span>
                  <div>
                    <h3 className={rowTitle}>{p.title}</h3>
                    <p className={`mt-3 text-base ${body}`}>{p.detail}</p>
                  </div>
                  {p.href !== undefined && (
                    <a
                      href={p.href}
                      className="col-start-2 inline-flex items-center gap-1 text-base font-medium text-[#0e0e0e] underline underline-offset-4 hover:opacity-70 sm:col-start-auto dark:text-white"
                    >
                      {copy.parts.readMore} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------- student lab */}
      <section id="student-lab" className="container-default section-shell scroll-mt-28" aria-labelledby="student-lab-title">
        <SectionHeader
          id="student-lab-title"
          eyebrow={copy.studentLab.eyebrow}
          title={copy.studentLab.title}
          intro={
            <>
              {copy.studentLab.introBefore}{" "}
              <Link href="/bootcamp" className="underline underline-offset-4">
                {copy.studentLab.introLink}
              </Link>{" "}
              {copy.studentLab.introAfter}
            </>
          }
        />
        <div className="mt-10">
          <ModuleGrid initial={projects} />
        </div>

        <h3 className={`mt-20 ${subheading}`}>{copy.studentLab.pathwayHeading}</h3>
        <div className="mt-8">
          <PathwayTimeline kitNames={kitNames} stages={copy.studentLab.pathway} />
        </div>

        <h3 className={`mt-20 ${subheading}`}>{copy.studentLab.toolsHeading}</h3>
        <div className="mt-8">
          <ToolStrip tools={copy.studentLab.tools} />
        </div>
      </section>

      {/* ------------------------------------------------------ staff training */}
      <section id="staff-training" className="container-default section-shell scroll-mt-28" aria-labelledby="staff-training-title">
        <SectionHeader
          id="staff-training-title"
          eyebrow={copy.staff.eyebrow}
          title={copy.staff.title}
          intro={copy.staff.intro}
        />
        <div className="mt-10">
          <TrackGrid tracks={copy.staff.tracks} />
        </div>

        <h3 className={`mt-20 ${subheading}`}>{copy.staff.optionsHeading}</h3>
        <div className="mt-8">
          <TrainingOptions options={copy.staff.options} />
        </div>

        <h3 className={`mt-20 ${subheading}`}>{copy.staff.handoverHeading}</h3>
        <div className="mt-8">
          <HandoverSteps steps={copy.staff.handover} />
        </div>
      </section>

      {/* ------------------------------------------------------------ the book */}
      <section id="the-book" className="container-default section-shell scroll-mt-28" aria-labelledby="the-book-title">
        <BookPanel copy={copy.book} />
      </section>

      {/* ----------------------------------------------------------- lab packs */}
      <section id="lab-packs" className="container-default section-shell scroll-mt-28" aria-labelledby="lab-packs-title">
        <SectionHeader
          id="lab-packs-title"
          eyebrow={copy.labPacks.eyebrow}
          title={copy.labPacks.title}
          intro={copy.labPacks.intro}
          action={
            <Link href="/kits" className="btn-secondary">
              {copy.labPacks.allKitsLabel} <ArrowUpRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-10">
          <LabPackGrid kitNames={kitNames} />
        </div>
        <div className="mt-6">
          <IntensiveKits kitNames={kitNames} copy={copy.labPacks.intensive} />
        </div>
      </section>

      {/* -------------------------------------------------------- who does what */}
      <section id="who-does-what" className="container-default section-shell scroll-mt-28" aria-labelledby="who-does-what-title">
        <SectionHeader id="who-does-what-title" eyebrow={copy.roles.eyebrow} title={copy.roles.title} />
        <div className="mt-10">
          <ProvidesColumns
            columns={[
              { title: copy.roles.okhubTitle, items: copy.roles.okhub },
              { title: copy.roles.schoolTitle, items: copy.roles.school },
            ]}
          />
        </div>

        <h3 className={`mt-20 ${subheading}`}>{copy.roles.milestonesHeading}</h3>
        <div className="mt-8">
          <MilestoneSteps milestones={copy.roles.milestones} note={copy.roles.milestonesNote} />
        </div>
      </section>

      {/* ------------------------------------------------------------- footage */}
      {moreClips.length > 0 && (
        <section className="container-default section-shell" aria-labelledby="footage">
          <SectionHeader
            id="footage"
            eyebrow={copy.footage.eyebrow}
            title={copy.footage.title}
            action={
              <Link href="/studio" className="btn-secondary">
                {copy.footage.linkLabel} <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-10">
            <FootageGrid clips={moreClips} />
          </div>
        </section>
      )}

      {/* ------------------------------------------------ open for students */}
      <RegistrationBand
        bootcamp={bootcampRegistration(getContent("bootcamp").data)}
        eyebrowText="For your students"
        title="Open for registration now."
        intro="Students who want more than the school lab can join the next bootcamp cohort or enter the Engineering Family Challenge."
      />

      {/* ----------------------------------------------------------------- CTA */}
      <CtaPanel
        title={copy.cta.title}
        body={copy.cta.body}
        actions={
          <>
            <LeadButton kind="school_proposal" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> Request a proposal
            </LeadButton>
            <a href={proposalMail} className="btn-secondary">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
            <Link href="/kits" className="btn-secondary">
              See the kits
            </Link>
          </>
        }
      />
    </main>
  );
}
