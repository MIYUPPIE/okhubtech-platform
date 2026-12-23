import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, CalendarClock, Cpu, Radar, Youtube, Zap, type LucideIcon } from "lucide-react";

import JsonLd from "@/components/JsonLd";
import BootcampBuilds from "@/components/bootcamp/BootcampBuilds";
import BootcampHeroReel from "@/components/bootcamp/BootcampHeroReel";
import {
  ChallengesAndPoints,
  CohortFacts,
  CurriculumMonths,
  FeesAndAdmission,
  LaptopRequirement,
  MethodSteps,
  PromiseRows,
  StorePackages,
  TeachToLearn,
  TimetableTables,
} from "@/components/bootcamp/Cohort";
import LeadButton from "@/components/leads/LeadButton";
import MediaFrame from "@/components/media/MediaFrame";
import DroneFlight from "@/components/motion/DroneFlight";
import Reveal from "@/components/motion/Reveal";
import RegistrationBand from "@/components/registration/RegistrationBand";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { BOOTCAMP_ROUTE, YOUTUBE_CHANNEL, YOUTUBE_HANDLE } from "@/lib/bootcamp";
import type { BootcampLoopStep, BootcampSectionCopy } from "@/lib/bootcamp-page";
import { getContent } from "@/lib/content";
import { BOOTCAMP_CLIPS } from "@/lib/media";
import { bootcampFacts } from "@/lib/programme-facts";
import { bootcampRegistration } from "@/lib/registration";
import { courseJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { fillDeep } from "@/lib/tokens";

/**
 * Every word and number on the page is the "bootcamp" document (admin: Site
 * content > Bootcamp page), pulled at build time when it passes
 * scripts/verify-programmes.mjs, else lib/bootcamp-page.ts. Copy writes
 * {tokens} ({tuition}, {ageRange}, {BuildCount}...) that are filled here from
 * the cohort's own numbers and the builds the page was built with.
 */
const projects = getContent("bootcamp-projects");
const page = getContent("bootcamp").data;
const copy = fillDeep(page, bootcampFacts({ cohort: page.cohort, projects: projects.data }));
/** Days, hours and the drone week, read from the timetable and the plan. */
const registration = bootcampRegistration(page);
const droneMonth = page.curriculum.months.find((m) => m.weeks.some((w) => w.week === registration.droneWeek));

export const metadata: Metadata = pageMetadata({
  path: "/bootcamp",
  title: copy.cohort.name,
  description: copy.seo.description,
  ogSlug: "bootcamp",
  ogAlt: "Students building a robotics project in the OKHub 4IR Bootcamp",
});

/** Sensing, decisions and actuation: the loop every build runs. Icons are stored by name. */
const LOOP_ICONS: Readonly<Record<BootcampLoopStep["icon"], LucideIcon>> = { radar: Radar, cpu: Cpu, zap: Zap };
const LOOP = copy.builds.loop.map((step) => ({ icon: LOOP_ICONS[step.icon] ?? Cpu, label: step.label }));

/** The cohort flyer: it carries text, so it waits for a click instead of looping. */
const FLYER = BOOTCAMP_CLIPS.find((c) => c.asset.id === "robotics-training-cohort") ?? BOOTCAMP_CLIPS[0];

/** Both apply buttons open the enquiry form with the enrolling cohort filled in. */
function ApplyButton() {
  return (
    <LeadButton kind="bootcamp_application" prefill={{ cohort: copy.cohort.intake }} className="btn-primary">
      Apply for the {copy.cohort.intake} <ArrowRight className="h-4 w-4" />
    </LeadButton>
  );
}

/** One section of the cohort: an anchored heading block over its body. */
function CohortSection({ id, section, children }: { id: string; section: BootcampSectionCopy; children: ReactNode }) {
  return (
    <section id={id} className="container-default section-shell scroll-mt-28" aria-labelledby={`${id}-title`}>
      <SectionHeader id={`${id}-title`} eyebrow={section.eyebrow} title={section.title} intro={section.intro} />
      <div className="mt-12">{children}</div>
    </section>
  );
}

/**
 * The 4IR Bootcamp: the enrolling cohort first (who, what, when, how much),
 * then the current cohort's builds as proof. The builds come from the content
 * API with lib/bootcamp.ts as the fallback: the build-time copy is baked into
 * the HTML and BootcampBuilds swaps in a newer published version in the
 * browser. Footage and captions come from lib/media.ts.
 */
export default function BootcampPage() {
  return (
    <div className="pb-8">
      <JsonLd
        data={courseJsonLd(SITE_URL, { name: `${copy.cohort.name}, ${copy.cohort.intake}`, description: copy.seo.description, path: BOOTCAMP_ROUTE })}
      />

      <PageHero
        eyebrow={copy.hero.eyebrow}
        title={copy.hero.title}
        intro={copy.hero.intro}
        actions={
          <>
            <ApplyButton />
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
              <Youtube className="h-4 w-4" /> Watch on YouTube
            </a>
          </>
        }
        aside={<BootcampHeroReel name={copy.cohort.name} />}
      >
        <CohortFacts hero={copy.hero} />
        {registration.schedule !== "" && (
          <p className="mt-4 flex items-center gap-3 text-base font-medium text-[#0e0e0e] dark:text-white">
            <CalendarClock className="h-5 w-5 shrink-0 text-black/60 dark:text-white/60" aria-hidden />
            {registration.schedule}.
          </p>
        )}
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

      {/* ---------------------------------------------------------- promises */}
      <section className="container-default pt-20 sm:pt-24" aria-labelledby="promises">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader id="promises" eyebrow={copy.promises.eyebrow} title={copy.promises.title} />
          </div>
          <div className="lg:col-span-8">
            <PromiseRows promises={copy.promises} />
          </div>
        </div>
      </section>

      <CohortSection id="how-it-works" section={copy.method}>
        <MethodSteps method={copy.method} />
      </CohortSection>

      <CohortSection id="curriculum" section={copy.curriculum}>
        <CurriculumMonths curriculum={copy.curriculum} />
      </CohortSection>

      {registration.droneWeek !== null && droneMonth !== undefined && (
        <section className="container-default pb-4" aria-labelledby="drones">
          <div className="grid items-center gap-x-6 gap-y-10 rounded-xl border border-[#d6d6d1] bg-white p-7 sm:p-10 lg:grid-cols-12 dark:border-white/10 dark:bg-[#141414]">
            <Reveal className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                Month {droneMonth.month}, week {registration.droneWeek}
              </p>
              <h3 id="drones" className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                Every student assembles, programs and flies a drone.
              </h3>
              <p className="mt-4 text-lg text-black/70 dark:text-white/70">
                {droneMonth.weeks.find((w) => w.week === registration.droneWeek)?.activity}. Then a gate course, flown by hand and by program.
              </p>
            </Reveal>
            <Reveal className="lg:col-span-7" delay={0.1}>
              <DroneFlight className="mx-auto w-full max-w-xl" />
            </Reveal>
          </div>
        </section>
      )}

      <CohortSection id="timetable" section={copy.timetable}>
        <TimetableTables timetable={copy.timetable} />
      </CohortSection>

      <CohortSection id="laptop" section={copy.laptop}>
        <LaptopRequirement laptop={copy.laptop} />
      </CohortSection>

      <CohortSection id="teach-to-learn" section={copy.teach}>
        <TeachToLearn teach={copy.teach} />
      </CohortSection>

      <CohortSection id="challenges" section={copy.challenges}>
        <ChallengesAndPoints challenges={copy.challenges} />
      </CohortSection>

      <CohortSection id="fees" section={copy.fees}>
        <FeesAndAdmission fees={copy.fees} cohort={copy.cohort} />
      </CohortSection>

      {/* ------------------------------------------------------------- store */}
      <section id="store" className="container-default section-shell scroll-mt-28" aria-labelledby="store-title">
        <SectionHeader
          id="store-title"
          eyebrow={copy.store.eyebrow}
          title={copy.store.title}
          intro={copy.store.intro}
          action={
            <Link href="/kits" className="btn-secondary">
              All kits <ArrowUpRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-12">
          <StorePackages store={copy.store} />
        </div>
      </section>

      {/* ------------------------------------------------------------ builds */}
      <section id="current-cohort" className="container-default section-shell scroll-mt-28" aria-labelledby="builds">
        <SectionHeader
          id="builds"
          eyebrow={copy.builds.eyebrow}
          title={copy.builds.title}
          intro={copy.builds.intro}
          action={
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="The loop every build runs">
              {LOOP.map(({ icon: Icon, label }, i) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/75 dark:border-white/10 dark:text-white/75">
                    <Icon className="h-4 w-4 text-black/60 dark:text-white/60" aria-hidden />
                    {label}
                  </span>
                  {i < LOOP.length - 1 && <ArrowRight className="h-4 w-4 text-black/30 dark:text-white/30" aria-hidden />}
                </li>
              ))}
            </ol>
          }
        />
        <BootcampBuilds initial={projects} />
      </section>

      {/* ------------------------------------------------------------ follow */}
      <section className="container-default pb-4" aria-label="Follow the cohort">
        <div className="grid gap-6 lg:grid-cols-12">
          {FLYER !== undefined && (
            <div className="lg:col-span-5">
              <MediaFrame item={FLYER} sizes="(max-width: 1024px) 100vw, 40vw" className="rounded-xl bg-black/90" />
            </div>
          )}

          <div className="grid gap-6 lg:col-span-7">
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
              <SpotlightCard className="flex h-full flex-col justify-between gap-8 p-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.follow.eyebrow}</p>
                  <p className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
                    {copy.follow.title}
                  </p>
                  <p className="mt-2 text-base text-black/65 dark:text-white/65">{YOUTUBE_HANDLE}</p>
                </div>
                <span className="inline-flex items-center gap-2 self-start text-base font-medium text-[#0e0e0e] underline-offset-4 group-hover:underline dark:text-white">
                  <Youtube className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden />
                  {copy.follow.linkLabel}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </SpotlightCard>
            </a>
          </div>
        </div>
      </section>

      <RegistrationBand
        bootcamp={registration}
        except="bootcamp"
        id="competition"
        eyebrowText="Also open to students"
        title="Older, or already studying engineering?"
        intro="The Engineering Family Challenge puts an engineer, a technologist, a technician and a craftsman on one team to build one working machine."
      />

      <CtaPanel
        title={copy.cta.title}
        body={copy.cta.body}
        actions={
          <>
            <ApplyButton />
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
              <Youtube className="h-4 w-4" /> Watch on YouTube
            </a>
          </>
        }
      />
    </div>
  );
}
