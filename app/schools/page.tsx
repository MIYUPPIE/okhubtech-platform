import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Boxes, FlaskConical, GraduationCap, Mail, MessageCircle } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import BookPanel from "@/components/schools/BookPanel";
import { FootageGrid, HeroClip } from "@/components/schools/Footage";
import { IntensiveKits, LabPackGrid } from "@/components/schools/LabPacks";
import ModuleGrid from "@/components/schools/ModuleGrid";
import { PathwayTimeline, ToolStrip } from "@/components/schools/Pathway";
import { MilestoneSteps, ProvidesColumns } from "@/components/schools/Roles";
import { HandoverSteps, TrackGrid, TrainingOptions } from "@/components/schools/Training";
import { body, eyebrow, subheading } from "@/components/schools/styles";
import { EMAIL, whatsappLink } from "@/lib/contact";
import { getContent } from "@/lib/content";
import { SECONDARY_CLIPS } from "@/lib/media";
import { PARTS } from "@/lib/schools";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/schools",
  title: "For secondary schools",
  description:
    "A robotics and AI lab for JSS1 to SS3, teacher training as a 3-day intensive or ten-session academy, and tested kits. From OKHub Technology, Ibadan.",
  ogSlug: "schools",
  ogAlt: "Secondary school students in a computer lab during an OKHub block-programming lesson",
});

/**
 * /schools. Kit names and the student module list come from getContent() at
 * build time (the admin's last published version, or lib/ when the API was
 * down); the module list also refreshes live in the browser. The plan itself
 * (pathway, sessions, packs and their totals) stays in lib/schools.ts and
 * lib/kits.ts, where scripts/verify-kits.mjs checks it against the schools PDF.
 */
const kits = getContent("kits");
const projects = getContent("bootcamp-projects");
const kitNames = Object.fromEntries(kits.data.map((k) => [k.slug, k.name]));

const PROPOSAL_SUBJECT = "Secondary school robotics partnership";
const proposalMail = `mailto:${EMAIL}?subject=${encodeURIComponent(PROPOSAL_SUBJECT)}`;
const proposalWhatsapp = whatsappLink(
  "Hello OKHub, I would like a proposal for the secondary school robotics partnership.",
);

/** Each of the three parts, its icon and the section that covers it. */
const PART_LINKS: Record<number, { href: string; icon: typeof FlaskConical }> = {
  1: { href: "#student-lab", icon: FlaskConical },
  2: { href: "#staff-training", icon: GraduationCap },
  3: { href: "#lab-packs", icon: Boxes },
};

const ON_THIS_PAGE = [
  { href: "#student-lab", label: "Student lab" },
  { href: "#staff-training", label: "Staff training" },
  { href: "#the-book", label: "The textbook" },
  { href: "#lab-packs", label: "Lab packs" },
  { href: "#who-does-what", label: "Who does what" },
];

export default function SchoolsPage() {
  const [heroClip, ...moreClips] = SECONDARY_CLIPS;

  return (
    <main className="pb-16">
      {/* ---------------------------------------------------------------- hero */}
      <PageHero
        eyebrow="For secondary schools, JSS1 to SS3"
        title="A robotics lab for your students. Training for your staff. The kits to run it."
        intro={
          <p>
            Most school robotics programmes buy kits and hope. This one trains the people who will teach, equips the
            room, and runs the first terms alongside your staff until they can run it alone. It is built from the
            material OKHub already teaches with.
          </p>
        }
        actions={
          <>
            <a href={proposalMail} className="btn-primary">
              <Mail className="h-4 w-4" /> Request a proposal
            </a>
            <a href={proposalWhatsapp} target="_blank" rel="noreferrer" className="btn-secondary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
          </>
        }
        aside={heroClip !== undefined ? <HeroClip clip={heroClip} /> : undefined}
      >
        <nav aria-label="On this page" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {ON_THIS_PAGE.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex rounded-full border border-black/10 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-black/70 transition hover:border-black/30 hover:text-black dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:border-white/30 dark:hover:text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {/* --------------------------------------------------------- three parts */}
      <section className="container-default pb-6 pt-6" aria-labelledby="three-parts">
        <SectionHeader id="three-parts" eyebrow="The partnership" title="One school, three parts." />
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {PARTS.map((p) => {
            const link = PART_LINKS[p.n];
            const Icon = link?.icon ?? FlaskConical;
            return (
              <li key={p.n}>
                <SpotlightCard className="flex h-full flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl border border-black/10 bg-[#f4f1e8] dark:border-white/10 dark:bg-white/5">
                      <Icon className="h-5 w-5 text-gold-ink" aria-hidden="true" />
                    </span>
                    <span className={eyebrow}>Part {p.n}</span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-black dark:text-white">{p.title}</h3>
                  <p className={`mt-3 ${body}`}>{p.detail}</p>
                  {link !== undefined && (
                    <a href={link.href} className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-gold-ink">
                      Read more <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </SpotlightCard>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ---------------------------------------------------------- student lab */}
      <section id="student-lab" className="container-default section-shell scroll-mt-28" aria-labelledby="student-lab-title">
        <SectionHeader
          id="student-lab-title"
          eyebrow="What students build"
          title="Six working systems. Not six worksheets."
          intro={
            <>
              The same module list our current{" "}
              <Link href="/bootcamp" className="underline underline-offset-4">
                4IR Bootcamp
              </Link>{" "}
              cohort runs. Every module ends with a wired, running system.
            </>
          }
        />
        <div className="mt-8">
          <ModuleGrid initial={projects} />
        </div>

        <h3 className={`mt-16 ${subheading}`}>JSS1 to SS3, mapped to the book and to the kits</h3>
        <div className="mt-6">
          <PathwayTimeline kitNames={kitNames} />
        </div>

        <h3 className={`mt-16 ${subheading}`}>Tools, by the stage students meet them</h3>
        <div className="mt-6">
          <ToolStrip />
        </div>
      </section>

      {/* ------------------------------------------------------ staff training */}
      <section id="staff-training" className="container-default section-shell scroll-mt-28" aria-labelledby="staff-training-title">
        <SectionHeader
          id="staff-training-title"
          eyebrow="Staff training"
          title="Train the teachers first. The programme outlives us."
          intro="A lab run by visiting instructors stops when they leave. Training puts the capability in your building: teachers who have built each project themselves, passed a safety gate, and led a class with support. ICT, Physics, Basic Technology and Maths teachers fit best. No electronics or programming background is needed."
        />
        <div className="mt-8">
          <TrackGrid />
        </div>

        <h3 className={`mt-16 ${subheading}`}>Teacher training: two ways in</h3>
        <div className="mt-6">
          <TrainingOptions />
        </div>

        <h3 className={`mt-16 ${subheading}`}>Observe, co-teach, lead</h3>
        <div className="mt-6">
          <HandoverSteps />
        </div>
      </section>

      {/* ------------------------------------------------------------ the book */}
      <section id="the-book" className="container-default section-shell scroll-mt-28" aria-labelledby="the-book-title">
        <BookPanel />
      </section>

      {/* ----------------------------------------------------------- lab packs */}
      <section id="lab-packs" className="container-default section-shell scroll-mt-28" aria-labelledby="lab-packs-title">
        <SectionHeader
          id="lab-packs-title"
          eyebrow="Lab packs"
          title="Kits sized for one class of 30."
          intro="Ten groups of three. The catalogue's school discount (5% off at 5 or more kits, 10% off at 10 or more) is applied to each pack's own kit count. Prices are confirmed on your invoice; training and instruction are quoted per school."
          action={
            <Link href="/kits" className="btn-secondary">
              All kits <ArrowUpRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-8">
          <LabPackGrid kitNames={kitNames} />
        </div>
        <div className="mt-5">
          <IntensiveKits kitNames={kitNames} />
        </div>
      </section>

      {/* -------------------------------------------------------- who does what */}
      <section id="who-does-what" className="container-default section-shell scroll-mt-28" aria-labelledby="who-does-what-title">
        <SectionHeader id="who-does-what-title" eyebrow="Who does what" title="What we bring, and what the school brings." />
        <div className="mt-8">
          <ProvidesColumns />
        </div>

        <h3 className={`mt-16 ${subheading}`}>What changes, and how you will see it</h3>
        <div className="mt-6">
          <MilestoneSteps />
        </div>
      </section>

      {/* ------------------------------------------------------------- footage */}
      {moreClips.length > 0 && (
        <section className="container-default section-shell" aria-labelledby="footage">
          <SectionHeader
            id="footage"
            eyebrow="In the classroom"
            title="Unstaged footage from our secondary sessions."
            action={
              <Link href="/studio" className="btn-secondary">
                More in the studio <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-8">
            <FootageGrid clips={moreClips} />
          </div>
        </section>
      )}

      {/* ----------------------------------------------------------------- CTA */}
      <CtaPanel
        title="Get a proposal written for your school."
        body="Tell us your class sizes, how many teachers you can release, and when you want to start. We will come back with a plan, a timetable and a quote."
        actions={
          <>
            <a href={proposalMail} className="btn-primary">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
            <a href={proposalWhatsapp} target="_blank" rel="noreferrer" className="btn-secondary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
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
