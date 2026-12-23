"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";

import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import AboutPhoto from "@/components/about/AboutPhoto";
import ChannelGrid, { type Channel } from "@/components/contact/ChannelGrid";
import QuickContactPanel from "@/components/contact/QuickContactPanel";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import { pageFacts, type PageCounts } from "@/lib/page-facts";
import { fillDeep, type AboutPage, type ContactChannel, type ContactPage, type PageFigure } from "@/lib/pages";

export type CompanyPageKey = "about" | "contact";

/** A link that leaves the site (or opens a mail or phone app). */
const leaves = (href: string): boolean => /^(https?:|mailto:|tel:)/.test(href);
/** A link that opens in a new tab: another site, or a file such as a PDF. */
const newTab = (href: string): boolean => /^https?:/.test(href) || (href.startsWith("/") && /\.[a-z0-9]+$/i.test(href));

/** Where each kind of channel links, after tokens are filled. */
function channelHref(kind: ContactChannel["kind"], facts: ReturnType<typeof pageFacts>): string | undefined {
  switch (kind) {
    case "email":
      return facts.mailto;
    case "phone":
      return facts.tel;
    case "whatsapp":
      return facts.whatsapp;
    case "instagram":
      return facts.instagram;
    case "facebook":
      return facts.facebook;
    default:
      return undefined;
  }
}

const toQuick = (h: PageFigure) => ({
  label: h.label,
  value: h.value,
  caption: h.caption,
  ...(h.href !== undefined ? { href: h.href, external: newTab(h.href) } : {}),
});

/** A heading id from a section title: "How we build" -> "how-we-build". */
const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * /about and /contact, from the "pages" content (lib/pages.ts, or the
 * admin's copy): the copy baked in at build time, then the admin's latest
 * published copy once useLiveContent has it. Counts are computed at build
 * time and passed in; contact details come from lib/contact.ts.
 *
 * Section order.
 *  /about:   hero (photo), figures, what we do and how we build, the story
 *            (AboutSection), further reading, call to action.
 *  /contact: hero (the three main channels), what to send, the form, every
 *            direct channel, further reading.
 *
 * Industrial clarity (docs/design/industrial-clarity.md): no boxes. Figures
 * are large plain numbers on hairlines, the two sections sit side by side as
 * hairline lists, and further reading is a list of rows. Theme-safe
 * throughout: every surface is the paper ground, light by day and near-black
 * at night.
 */
export default function CompanyPageView({
  page,
  initial,
  counts,
}: {
  page: CompanyPageKey;
  initial: Loaded<"pages">;
  counts: PageCounts;
}) {
  const live = useLiveContent(initial);
  const facts = pageFacts(counts, live.contact.whatsappMessage);
  const doc = fillDeep(live, facts);
  const isAbout = page === "about";
  const isContact = page === "contact";
  const config: AboutPage | ContactPage = isAbout ? doc.about : doc.contact;
  const about = doc.about;
  const contact = doc.contact;

  const channels: Channel[] = contact.channels.map((c) => {
    const href = channelHref(c.kind, facts);
    return { kind: c.kind, title: c.title, detail: c.detail, meta: c.meta, ...(href !== undefined ? { href, external: newTab(href) } : {}) };
  });

  const actions = (
    <>
      {leaves(config.cta.href) ? (
        <a href={config.cta.href} className="btn-primary">
          {config.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      ) : (
        <Link href={config.cta.href} className="btn-primary">
          {config.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
      {newTab(config.secondaryCta.href) ? (
        <a href={config.secondaryCta.href} target="_blank" rel="noreferrer" className="btn-secondary">
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> {config.secondaryCta.label}
        </a>
      ) : leaves(config.secondaryCta.href) ? (
        <a href={config.secondaryCta.href} className="btn-secondary">
          {config.secondaryCta.label}
        </a>
      ) : (
        <Link href={config.secondaryCta.href} className="btn-secondary">
          {config.secondaryCta.label}
        </Link>
      )}
    </>
  );

  return (
    <div className="pb-8">
      <PageHero
        eyebrow={config.badge}
        title={config.title}
        intro={<p>{config.description}</p>}
        actions={actions}
        aside={isAbout ? <AboutPhoto photo={about.photo} /> : <QuickContactPanel items={contact.highlights.map(toQuick)} />}
      />

      {!isContact && (
        <section className="container-default pt-16" aria-label="At a glance">
          <dl className="grid gap-x-6 md:grid-cols-3">
            {config.highlights.map((highlight) => (
              <div key={highlight.label} className="border-t border-[#d6d6d1] py-8 dark:border-white/10">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  {highlight.label}
                </dt>
                <dd className="mt-4 font-display text-[clamp(3rem,6vw,4.5rem)] font-semibold leading-none tracking-[-0.04em] text-[#0e0e0e] dark:text-white">
                  {highlight.value}
                </dd>
                <dd className="mt-4 max-w-sm text-base text-black/65 dark:text-white/65">{highlight.caption}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className={`container-default ${isContact ? "pt-20" : "section-shell"}`}>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          {config.sections.map((section) => {
            const id = slugify(section.title);
            return (
              <article key={section.title} aria-labelledby={id}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  {section.eyebrow}
                </p>
                <h2
                  id={id}
                  className="mt-3 font-display text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
                >
                  {section.title}
                </h2>
                <p className="mt-4 text-lg text-black/70 dark:text-white/70">{section.description}</p>
                <ul className="mt-8 border-b border-[#d6d6d1] dark:border-white/10">
                  {section.bullets.map((bullet, i) => (
                    <li
                      key={bullet}
                      className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 border-t border-[#d6d6d1] py-5 text-base text-[#0e0e0e] dark:border-white/10 dark:text-white"
                    >
                      <span className="text-sm text-black/50 dark:text-white/50" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {isContact && <ContactSection copy={contact.form} />}

      {isContact && <ChannelGrid channels={channels} />}

      {/* Moved off the homepage. The story belongs on the page people open
          when they want the story. */}
      {isAbout && <AboutSection story={about.story} />}

      {config.resources.length > 0 && (
        <section className="container-default pb-16" aria-labelledby="further">
          <SectionHeader id="further" eyebrow="Resources" title="Keep reading" />
          <ul className="mt-10 border-b border-[#d6d6d1] dark:border-white/10">
            {config.resources.map((resource) => {
              const inner = (
                <>
                  <span className="font-display text-xl font-semibold tracking-[-0.01em] text-[#0e0e0e] group-hover:underline group-hover:underline-offset-4 sm:text-2xl dark:text-white">
                    {resource.label}
                  </span>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-black/50 transition-colors group-hover:text-[#0e0e0e] dark:text-white/50 dark:group-hover:text-white"
                    aria-hidden="true"
                  />
                </>
              );
              const linkClass =
                "group flex items-center justify-between gap-6 rounded-lg py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white";
              return (
                <li key={resource.label} className="border-t border-[#d6d6d1] dark:border-white/10">
                  {newTab(resource.href) ? (
                    <a href={resource.href} target="_blank" rel="noreferrer" className={linkClass}>
                      {inner}
                    </a>
                  ) : leaves(resource.href) ? (
                    <a href={resource.href} className={linkClass}>
                      {inner}
                    </a>
                  ) : (
                    <Link href={resource.href} className={linkClass}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {isAbout && (
        <CtaPanel
          title={about.closing.title}
          actions={
            <>
              {leaves(about.cta.href) ? (
                <a href={about.cta.href} className="btn-primary">
                  {about.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <Link href={about.cta.href} className="btn-primary">
                  {about.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              <Link href="/contact" className="btn-secondary">
                {about.closing.contactLabel}
              </Link>
            </>
          }
        />
      )}
    </div>
  );
}
