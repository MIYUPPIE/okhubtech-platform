"use client";

import { ArrowRight, Mail, MessageCircle } from "lucide-react";

import LeadButton from "@/components/leads/LeadButton";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import { EMAIL } from "@/lib/contact";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import type { Practice, PracticeId } from "@/lib/practices";

import LinkRows from "./LinkRows";
import ProcessSteps from "./ProcessSteps";
import WorkCard, { type ProductCardData } from "./WorkCard";
import { eyebrow, focusRing, rule, rowNo, stepNo } from "./ui";

/**
 * The body of a practice page (AI, web, data, robotics).
 *
 * Renders from the copy baked in at build time, then from the admin's latest
 * published copy once `useLiveContent` has it. If the live collection lost
 * this practice, the built one stays on screen: a page never goes blank.
 *
 * Section order: hero with a plain "On this page" index of the groups; one
 * section per group of work (heading in 4 columns, its work cards in 8); the
 * process as numbered rows; the stack (data only); where next; and the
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

  // The /services/<slug> page this practice lives on, e.g. "ai-machine-learning".
  const service = practice.path.split("/").filter(Boolean).pop() ?? "general";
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
            <LeadButton kind="service_enquiry" prefill={{ service }} titles={{ [service]: practice.title }} opener={practice.enquiry} className="btn-primary">
              <MessageCircle className="h-4 w-4" /> Talk about a project
            </LeadButton>
            <a href={mail} className="btn-secondary">
              <Mail className="h-4 w-4" /> Email us
            </a>
          </>
        }
        aside={
          <nav aria-label={`${practice.title}: on this page`}>
            <p className={eyebrow}>On this page</p>
            <ol className="mt-4">
              {practice.groups.map((g, i) => (
                <li key={g.slug} className={rule}>
                  <a
                    href={`#${g.slug}`}
                    className={`group flex items-baseline gap-4 py-4 text-[#0e0e0e] dark:text-white ${focusRing}`}
                  >
                    <span className={rowNo}>{stepNo(i)}</span>
                    <span className="flex-1 text-base font-medium underline-offset-4 group-hover:underline">{g.title}</span>
                    <span className="text-sm text-black/55 dark:text-white/55">
                      {shown(g).length}
                      <span className="sr-only"> pieces of work</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 self-center text-black/40 transition group-hover:translate-x-0.5 group-hover:text-[#0e0e0e] motion-reduce:transition-none dark:text-white/40 dark:group-hover:text-white"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ol>
            <a
              href="#process"
              className={`group mt-5 flex items-center justify-between text-base font-medium text-[#0e0e0e] dark:text-white ${focusRing}`}
            >
              <span className="underline-offset-4 group-hover:underline">{practice.stepsTitle}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </nav>
        }
      />

      {practice.groups.map((g) => {
        const work = shown(g);
        // Two columns of cards; an odd count lets the first card run full width.
        const wideFirst = work.length % 2 === 1 && work.length > 1;
        return (
          <section key={g.slug} id={g.slug} className="container-default section-shell scroll-mt-24" aria-labelledby={`${g.slug}-title`}>
            <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <SectionHeader id={`${g.slug}-title`} eyebrow={practice.title} title={g.title} intro={g.summary} />
                </div>
              </div>
              <ul className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
                {work.map((w, i) => {
                  const wide = work.length === 1 || (wideFirst && i === 0);
                  return (
                    <li key={`${w.kind}-${w.slug}`} className={wide ? "sm:col-span-2" : ""}>
                      <WorkCard work={w} products={bySlug} wide={wide} />
                    </li>
                  );
                })}
              </ul>
            </div>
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
          <dl className="mt-10">
            {practice.stack.map((item) => (
              <div
                key={item.label}
                className={`grid gap-x-6 gap-y-2 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:items-baseline ${rule}`}
              >
                <dt className={eyebrow}>{item.label}</dt>
                <dd className="font-display text-xl font-semibold tracking-[-0.01em] text-[#0e0e0e] sm:text-2xl dark:text-white">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="container-default section-shell" aria-labelledby="next-title">
        <SectionHeader id="next-title" eyebrow="Keep going" title="Where next" />
        <LinkRows links={practice.learn} />
      </section>

      <CtaPanel
        title="Tell us what you need."
        actions={
          <>
            <LeadButton kind="service_enquiry" prefill={{ service }} titles={{ [service]: practice.title }} opener={practice.enquiry} className="btn-primary">
              <MessageCircle className="h-4 w-4" /> Talk about a project
            </LeadButton>
            <a href={mail} className="btn-secondary">
              <Mail className="h-4 w-4" /> Email us
            </a>
          </>
        }
      />
    </>
  );
}
