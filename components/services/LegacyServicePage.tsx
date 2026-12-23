import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";

import JsonLd from "@/components/JsonLd";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { EMAIL, whatsappLink } from "@/lib/contact";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

import { badge, bentoSpan, body, eyebrow, stepNo } from "./ui";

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
  /** What the service covers, one card each. */
  offers: readonly string[];
  /** Extra prose sections the page already carries ("Why choose us?" ...). */
  notes?: readonly { title: string; body: ReactNode }[];
};

/**
 * The six service pages that predate lib/practices.ts (3D, cybersecurity,
 * digital marketing, drones, networking, renewable energy).
 *
 * Their copy is passed in exactly as each page had it; this component only
 * lays it out. It adds no figures and no claims: the hero, a bento of what
 * the service covers, any notes the page carries, and a call to action. When
 * one of these services gets real work on file, it should move to
 * lib/practices.ts and PracticePage like AI, web, data and robotics.
 */
export default function LegacyServicePage({ service }: { service: LegacyService }) {
  const { title, path, description, tagline, intro, icon: Icon, offers, notes } = service;
  const enquiry = whatsappLink(`Hello OKHub, I would like to talk about ${title.toLowerCase()}.`);
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(`${title} enquiry`)}`;

  const actions = (
    <>
      <a href={enquiry} target="_blank" rel="noreferrer" className="btn-primary">
        <MessageCircle className="h-4 w-4" /> Talk to us
      </a>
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
        aside={
          <div className="relative mx-auto hidden aspect-square w-full max-w-xs place-items-center lg:grid" aria-hidden="true">
            <span className="absolute inset-6 rounded-full border border-dashed border-black/15 dark:border-white/15" />
            <span className="absolute inset-16 rounded-full border border-black/10 dark:border-white/10" />
            <span className="moving-border grid h-28 w-28 place-items-center rounded-[2rem] p-[1.5px] shadow-xl">
              <span className="grid h-full w-full place-items-center rounded-[calc(2rem-1.5px)] bg-white dark:bg-[#0b0b0b]">
                <Icon className="h-12 w-12 text-gold-ink" strokeWidth={1.5} />
              </span>
            </span>
          </div>
        }
      />

      <section className="container-default section-shell" aria-labelledby="covers-title">
        <SectionHeader id="covers-title" eyebrow={title} title="What it covers" />
        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o, i) => (
            <li key={o} className={bentoSpan(i, offers.length)}>
              <SpotlightCard className="flex h-full items-start gap-4">
                <span className={badge} aria-hidden="true">
                  {stepNo(i)}
                </span>
                <span className="pt-1 font-display text-lg font-semibold text-black dark:text-white">{o}</span>
              </SpotlightCard>
            </li>
          ))}
        </ul>
      </section>

      {notes !== undefined && notes.length > 0 && (
        <section className="container-default pb-10" aria-label={`More on ${title}`}>
          <div className="grid gap-4 md:grid-cols-2">
            {notes.map((n) => (
              <SpotlightCard key={n.title}>
                <p className={eyebrow}>{title}</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-black dark:text-white">{n.title}</h2>
                <div className={`mt-3 leading-7 ${body}`}>{n.body}</div>
              </SpotlightCard>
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
