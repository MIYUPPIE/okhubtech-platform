"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MessageCircle } from "lucide-react";

import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { EMAIL, whatsappLink } from "@/lib/contact";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import type { Practice, PracticeId } from "@/lib/practices";

import ProcessSteps from "./ProcessSteps";
import WorkCard, { type ProductCardData } from "./WorkCard";
import { bentoSpan, body, cardTitle, eyebrow } from "./ui";

/**
 * The body of a practice page (AI, web, data, robotics).
 *
 * Renders from the copy baked in at build time, then from the admin's latest
 * published copy once `useLiveContent` has it. If the live collection lost
 * this practice, the built one stays on screen: a page never goes blank.
 *
 * Section order: hero with a jump index of the groups, one bento grid per
 * group of work, the process, the stack (data only), where next, and the
 * closing call to action.
 */
export default function PracticeView({
  id,
  initial,
  fallback,
  products,
}: {
  id: PracticeId;
  initial: Loaded<"practices">;
  fallback: Practice;
  products: readonly ProductCardData[];
}) {
  const live = useLiveContent(initial);
  const practice = live.find((p) => p.id === id) ?? fallback;
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const enquiry = whatsappLink(practice.enquiry);
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(`${practice.title} project`)}`;
  const shown = (g: Practice["groups"][number]) =>
    g.work.filter((w) => w.kind !== "product" || bySlug.has(w.slug));

  return (
    <>
      <PageHero
        eyebrow={practice.title}
        title={practice.headline}
        intro={practice.intro}
        actions={
          <>
            <a href={enquiry} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> Talk about a project
            </a>
            <a href={mail} className="btn-secondary">
              <Mail className="h-4 w-4" /> Email us
            </a>
          </>
        }
        aside={
          <nav aria-label={`${practice.title}: on this page`} className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
            <div className="rounded-[calc(1.6rem-1.5px)] bg-white/90 p-6 backdrop-blur dark:bg-[#0b0b0b]/90">
              <p className={eyebrow}>On this page</p>
              <ol className="mt-4 divide-y divide-black/10 dark:divide-white/10">
                {practice.groups.map((g, i) => (
                  <li key={g.slug}>
                    <a
                      href={`#${g.slug}`}
                      className="group flex items-center gap-4 py-3 text-black transition hover:text-gold-ink dark:text-white dark:hover:text-gold-ink"
                    >
                      <span className="font-display text-sm text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 font-medium">{g.title}</span>
                      <span className="text-xs text-black/50 dark:text-white/50">
                        {shown(g).length}
                        <span className="sr-only"> pieces of work</span>
                      </span>
                      <ArrowRight
                        className="h-4 w-4 opacity-40 transition group-hover:translate-x-0.5 group-hover:opacity-100 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ol>
              <a
                href="#process"
                className="mt-2 flex items-center justify-between border-t border-black/10 pt-4 text-sm text-black/70 hover:text-gold-ink dark:border-white/10 dark:text-white/70 dark:hover:text-gold-ink"
              >
                {practice.stepsTitle} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </nav>
        }
      />

      {practice.groups.map((g) => {
        const work = shown(g);
        return (
          <section key={g.slug} id={g.slug} className="container-default section-shell scroll-mt-24" aria-labelledby={`${g.slug}-title`}>
            <SectionHeader id={`${g.slug}-title`} eyebrow={practice.title} title={g.title} intro={g.summary} />
            <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {work.map((w, i) => {
                const span = bentoSpan(i, work.length);
                return (
                  <li key={`${w.kind}-${w.slug}`} className={span}>
                    <WorkCard work={w} products={bySlug} wide={span !== ""} />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section id="process" className="container-default section-shell scroll-mt-24" aria-labelledby="process-title">
        <SectionHeader id="process-title" eyebrow="Process" title={practice.stepsTitle} />
        <ProcessSteps steps={practice.steps} />
      </section>

      {practice.stack !== undefined && practice.stack.length > 0 && (
        <section className="container-default section-shell" aria-labelledby="stack-title">
          <SectionHeader id="stack-title" eyebrow="Stack" title="What we work with" />
          <dl className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {practice.stack.map((item) => (
              <SpotlightCard key={item.label}>
                <dt className={eyebrow}>{item.label}</dt>
                <dd className="mt-3 font-display text-lg font-semibold text-black dark:text-white">{item.value}</dd>
              </SpotlightCard>
            ))}
          </dl>
        </section>
      )}

      <section className="container-default pb-4 pt-10" aria-labelledby="next-title">
        <SectionHeader id="next-title" eyebrow="Keep going" title="Where next" />
        <ul className={`mt-8 grid gap-4 md:grid-cols-2 ${practice.learn.length >= 3 ? "lg:grid-cols-3" : ""}`}>
          {practice.learn.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary">
                <SpotlightCard className="flex h-full items-start justify-between gap-4">
                  <span>
                    <span className={`block ${cardTitle}`}>{l.label}</span>
                    <span className={`mt-1 block text-sm ${body}`}>{l.detail}</span>
                  </span>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-black/30 transition group-hover:text-gold-ink motion-reduce:transition-none dark:text-white/30"
                    aria-hidden="true"
                  />
                </SpotlightCard>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaPanel
        title="Tell us what you need."
        actions={
          <>
            <a href={enquiry} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> Talk about a project
            </a>
            <a href={mail} className="btn-secondary">
              <Mail className="h-4 w-4" /> Email us
            </a>
          </>
        }
      />
    </>
  );
}
