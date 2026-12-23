import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";

import JsonLd from "@/components/JsonLd";
import LeadButton from "@/components/leads/LeadButton";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import { EMAIL } from "@/lib/contact";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

import { body, eyebrow, icon as iconClass, rowNo, rule, stepNo } from "./ui";

export type LegacyService = {
  /** Page h1 and breadcrumb name. */
  title: string;
  path: string;
  /** The page's meta description; also the structured-data description. */
  description: string;
  /** The page's one-line positioning, shown under the h1. */
  tagline: string;
  /** Longer intro paragraph, where the page has one. */
  intro?: string;
  icon: LucideIcon;
  /** What the service covers, one numbered row each. */
  offers: readonly string[];
  /** Extra prose sections the page already carries ("Why choose us?" ...). */
  notes?: readonly { title: string; body: ReactNode }[];
};

/**
 * The six service pages that predate lib/practices.ts (3D, cybersecurity,
 * digital marketing, drones, networking, renewable energy).
 *
 * Their copy is passed in exactly as each page had it; this component only
 * lays it out. It adds no figures and no claims: the hero, what the service
 * covers as numbered rows (heading in 4 columns, rows in 8), any notes the
 * page carries as plain columns of prose, and a call to action. When
 * one of these services gets real work on file, it should move to
 * lib/practices.ts and PracticePage like AI, web, data and robotics.
 */
export default function LegacyServicePage({ service }: { service: LegacyService }) {
  const { title, path, description, tagline, intro, icon: Icon, offers, notes } = service;
  // The /services/<slug> page this is, e.g. "networking".
  const slug = path.split("/").filter(Boolean).pop() ?? "general";
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(`${title} enquiry`)}`;

  const actions = (
    <>
      <LeadButton
        kind="service_enquiry"
        prefill={{ service: slug }}
        titles={{ [slug]: title }}
        opener={`Hello OKHub, I would like to talk about ${title.toLowerCase()}.`}
        className="btn-primary"
      >
        <MessageCircle className="h-4 w-4" /> Talk to us
      </LeadButton>
      <a href={mail} className="btn-secondary">
        <Mail className="h-4 w-4" /> Email us
      </a>
    </>
  );

  return (
    <div className="pb-16">
      <JsonLd data={serviceJsonLd(SITE_URL, { name: title, path, description, serviceType: [title] })} />
      <JsonLd
        data={breadcrumbJsonLd(SITE_URL, [
          { name: "Home", path: "" },
          { name: "Services", path: "/services" },
          { name: title, path },
        ])}
      />

      <PageHero
        eyebrow="Services"
        title={title}
        intro={
          <>
            <p className="font-display text-xl text-black sm:text-2xl dark:text-white">{tagline}</p>
            {intro !== undefined && <p className="mt-4">{intro}</p>}
          </>
        }
        actions={actions}
      />

      <section className="container-default section-shell" aria-labelledby="covers-title">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Icon className={iconClass} aria-hidden="true" />
            <div className="mt-5">
              <SectionHeader id="covers-title" eyebrow={title} title="What it covers" />
            </div>
          </div>
          <ol className="lg:col-span-8">
            {offers.map((o, i) => (
              <li key={o} className={`grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-6 py-6 sm:grid-cols-[4rem_minmax(0,1fr)] ${rule}`}>
                <span className={rowNo} aria-hidden="true">
                  {stepNo(i)}
                </span>
                <span className="font-display text-xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-2xl dark:text-white">{o}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {notes !== undefined && notes.length > 0 && (
        <section className="container-default pb-10" aria-label={`More on ${title}`}>
          <div className="grid gap-x-12 gap-y-14 md:grid-cols-2">
            {notes.map((n) => (
              <div key={n.title} className="border-t border-[#d6d6d1] pt-8 dark:border-white/10">
                <p className={eyebrow}>{title}</p>
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                  {n.title}
                </h2>
                <div className={`mt-4 text-base leading-7 sm:text-lg sm:leading-8 ${body}`}>{n.body}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <CtaPanel
        title="Tell us what you need."
        actions={
          <>
            {actions}
            <Link href="/services" className="btn-secondary">
              All services <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />
    </div>
  );
}
