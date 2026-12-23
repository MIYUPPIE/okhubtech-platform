"use client";

/**
 * The home page, editable in the admin (Site content > Home page).
 *
 * The build bakes in the "home" document (from the API when it passed the
 * gates, else lib/home.ts). Once the page is on screen, useLiveContent swaps
 * in a newer published version, so an admin edit shows without a rebuild.
 *
 * Copy comes from the document; every price and count comes from `facts`
 * and `counts`, computed from the data files at build time. The hero video,
 * clips, 3D office and project carousel are passed in from the server page.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Building2, GraduationCap, Handshake, Mail, MessageCircle, Phone, School } from "lucide-react";

import LeadButton from "@/components/leads/LeadButton";
import ReelsSection from "@/components/ReelsSection";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { EMAIL, MAILTO, PHONE_DISPLAY, TEL } from "@/lib/contact";
import { useLiveContent } from "@/lib/content/live";
import type { Loaded } from "@/lib/content/types";
import { fillTokens, type Audience } from "@/lib/home";
import type { HomeCounts, HomeFacts } from "@/lib/home-facts";
import type { SecurityTrack } from "@/lib/security";

const AUDIENCE_ICONS: Record<Audience["id"], typeof Building2> = {
  business: Building2,
  learners: GraduationCap,
  schools: School,
  partners: Handshake,
};

// Industrial clarity (docs/design/industrial-clarity.md): hairline rules,
// ink text, gold only on the primary button.
const rule = "border-[#d6d6d1] dark:border-white/10";
const ink = "text-[#0e0e0e] dark:text-white";
const body = "text-black/70 dark:text-white/70";
const muted = "text-black/50 dark:text-white/50";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
const rowTitle = `font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl ${ink}`;
const textLink = `inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline ${ink}`;
const num = (i: number) => String(i + 1).padStart(2, "0");

const SECURITY_ROUTE = "/services/cctv-surveillance";

/** "a, b or c" */
function joinOr(nodes: ReactNode[]): ReactNode[] {
  return nodes.flatMap((node, i) => {
    if (i === 0) return [node];
    return [i === nodes.length - 1 ? " or " : ", ", node];
  });
}

export default function HomePage({
  initial,
  facts,
  counts,
  tracks,
  quoteWhatsapp,
  showcase,
  clips,
  office,
  carousel,
  registration,
}: {
  initial: Loaded<"home">;
  facts: HomeFacts;
  counts: HomeCounts;
  tracks: readonly SecurityTrack[];
  quoteWhatsapp: string;
  showcase: ReactNode;
  clips: ReactNode;
  office: ReactNode;
  carousel: ReactNode;
  /** The "registration open" band: the enrolling bootcamp cohort and the Engineering Family Challenge. */
  registration: ReactNode;
}) {
  const home = useLiveContent(initial);
  const fill = (text: string) => fillTokens(text, facts);
  const { hero } = home;

  return (
    <>
      {/* ---------------------------------------------------------------- hero */}
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.headline}
        intro={hero.summary}
        actions={
          <>
            <Link href={hero.primary.href} className="btn-primary">
              {hero.primary.label} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={hero.secondary.href} className="btn-secondary">
              {hero.secondary.label}
            </Link>
            <a href={quoteWhatsapp} target="_blank" rel="noreferrer" className="btn-secondary">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </>
        }
        aside={showcase}
      >
        <div className="mt-14">{clips}</div>
      </PageHero>

      {registration}

      {/* ----------------------------------------------------------- audiences */}
      <section className="container-default section-shell" aria-labelledby="paths">
        <SectionHeader id="paths" title={home.audiences.heading} />
        <ul className={`mt-12 border-b ${rule}`}>
          {home.audiences.items.map((a, i) => {
            const Icon = AUDIENCE_ICONS[a.id];
            return (
              <li key={a.id} className={`grid gap-x-6 gap-y-6 border-t py-10 lg:grid-cols-12 ${rule}`}>
                <span className={`text-sm tabular-nums lg:col-span-1 lg:pt-1 ${muted}`}>{num(i)}</span>
                <div className="lg:col-span-6">
                  <p className={`flex items-center gap-2 ${eyebrow}`}>
                    <Icon className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" /> {a.kicker}
                  </p>
                  <h3 className={`mt-3 ${rowTitle}`}>{a.title}</h3>
                  <p className={`mt-3 max-w-xl text-lg ${body}`}>{fill(a.pitch)}</p>
                </div>
                <div className="flex flex-col items-start gap-6 lg:col-span-5">
                  <ul className="space-y-2">
                    {a.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className={`text-base underline-offset-4 hover:underline ${ink}`}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={a.cta.href} className="btn-secondary whitespace-nowrap">
                    {a.cta.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------- CCTV & access control */}
      <section className="container-default section-shell" aria-labelledby="security">
        <div className="grid gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              id="security"
              eyebrow={home.security.kicker}
              title={home.security.title}
              intro={fill(home.security.summary)}
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={SECURITY_ROUTE} className="btn-primary">
                {home.security.buttonLabel} <ArrowRight className="h-4 w-4" />
              </Link>
              <LeadButton kind="cctv_quote" opener={home.security.whatsappMessage} className="btn-secondary">
                <MessageCircle className="h-4 w-4" /> {home.security.whatsappLabel}
              </LeadButton>
            </div>
          </div>
          <div className="lg:col-span-7 lg:pt-8">
            <ul className={`border-b ${rule}`}>
              {tracks.map((t, i) => (
                <li key={t.id}>
                  <Link
                    href={`${SECURITY_ROUTE}#${t.id}`}
                    className={`group grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 border-t py-7 sm:grid-cols-[4rem_1fr_auto] ${rule}`}
                  >
                    <span className={`text-sm tabular-nums ${muted}`}>{num(i)}</span>
                    <span>
                      <span className={`block ${rowTitle} group-hover:underline group-hover:underline-offset-4`}>{t.title}</span>
                      <span className={`mt-2 block text-base ${body}`}>{t.tagline}</span>
                    </span>
                    <ArrowRight
                      className="hidden h-5 w-5 text-black/60 transition-transform group-hover:translate-x-1 sm:block dark:text-white/60"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- shop */}
      <section className="container-default section-shell" aria-labelledby="buy">
        <SectionHeader id="buy" title={home.shop.heading} />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {home.shop.offers.map((o) => (
            <Link key={o.href} href={o.href} className="group block h-full">
              <SpotlightCard className="flex h-full flex-col">
                <p className={eyebrow}>{o.kicker}</p>
                <p className={`mt-4 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl ${ink}`}>{fill(o.price)}</p>
                <p className={`mt-3 text-base ${body}`}>{fill(o.text)}</p>
                <span className={`mt-auto pt-8 text-base ${textLink}`}>
                  {o.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </SpotlightCard>
            </Link>
          ))}
        </div>
        <p className={`mt-5 text-sm ${muted}`}>{fill(home.shop.note)}</p>
      </section>

      {/* -------------------------------------------------------------- proof */}
      <section className="container-default section-shell" aria-label="OKHub in numbers">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {home.proof.items.map((p) => (
            <li key={p.label} className={`border-t ${rule}`}>
              <Link href={p.href} className="group block pt-6">
                <span
                  className={`block font-display text-[clamp(3rem,6vw,4.5rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums ${ink}`}
                >
                  {counts[p.count]}
                </span>
                <span className={`mt-4 block text-base group-hover:underline group-hover:underline-offset-4 ${body}`}>
                  {p.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------- the office */}
      <section className="container-default pb-10 pt-24" aria-labelledby="office">
        <SectionHeader id="office" title={home.office.title} intro={home.office.intro} />
      </section>
      {office}

      {carousel}

      {/* ---------------------------------------------------------- practices */}
      <section className="container-default section-shell" aria-labelledby="practices">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-8 lg:col-span-4">
            <SectionHeader id="practices" title={home.practices.heading} />
            <Link href="/services" className="btn-secondary">
              {home.practices.buttonLabel} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="grid gap-x-8 md:grid-cols-2 lg:col-span-8">
            {home.practices.items.map((p, i) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className={`group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 border-t py-5 ${rule}`}
                >
                  <span className={`text-sm tabular-nums ${muted}`}>{num(i)}</span>
                  <span
                    className={`font-display text-xl font-semibold tracking-[-0.02em] group-hover:underline group-hover:underline-offset-4 ${ink}`}
                  >
                    {p.label}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 self-center text-black/50 transition-transform group-hover:translate-x-1 dark:text-white/50"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ReelsSection heading={home.reels.heading} />

      {/* ---------------------------------------------------------------- FAQ */}
      <section className="container-default section-shell" aria-labelledby="faq">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader id="faq" title={home.faq.heading} />
          </div>
          <dl className={`border-b lg:col-span-8 ${rule}`}>
            {home.faq.items.map((f) => (
              <div key={f.q} className={`border-t py-7 ${rule}`}>
                <dt className={`font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl ${ink}`}>{f.q}</dt>
                <dd className={`mt-3 max-w-2xl text-base ${body}`}>{fill(f.a)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------------------------------------------------------- CTA */}
      <CtaPanel
        title={home.cta.title}
        body={
          <>
            {fill(home.cta.body)}
            {home.cta.readFirst.length > 0 && (
              <span className="mt-6 block text-base text-white/60">
                Prefer to read first?{" "}
                {joinOr(
                  home.cta.readFirst.map((l) => (
                    <Link key={l.href} href={l.href} className="text-white underline underline-offset-4">
                      {l.label}
                    </Link>
                  )),
                )}
                .
              </span>
            )}
          </>
        }
        actions={
          <>
            <a href={quoteWhatsapp} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> {home.cta.whatsappLabel}
            </a>
            <a href={TEL} className="btn-secondary">
              <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
            </a>
            <a href={MAILTO} className="btn-secondary">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
          </>
        }
      />
    </>
  );
}
