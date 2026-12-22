import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Brain, Mail, MessageCircle } from "lucide-react";

import JsonLd from "@/components/JsonLd";
import { AI_DESCRIPTION, AI_INTRO, AI_LEARN, AI_PATH, AI_STEPS, AI_TITLE, CAPABILITIES } from "@/lib/ai";
import { EMAIL, whatsappLink } from "@/lib/contact";
import { productBySlug } from "@/lib/products";
import { breadcrumbJsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: AI_PATH,
  title: AI_TITLE,
  description: AI_DESCRIPTION,
  ogSlug: "ai",
  ogAlt: "AI & Machine Learning at OKHub",
});

/**
 * The single AI page. /ai and /expertise/ai-ml 301 here; content and rules in
 * lib/ai.ts. Products are looked up by slug so their names and taglines come
 * from lib/products.ts, never retyped.
 */

const card = "rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5";
const body = "text-black/70 dark:text-white/70";
const heading = "font-display text-xl font-semibold text-black dark:text-white";
const enquiry = whatsappLink("Hello OKHub, I would like to talk about an AI project.");
const mail = `mailto:${EMAIL}?subject=${encodeURIComponent("AI project")}`;

export default function AIMachineLearningPage() {
  return (
    <main className="pb-16">
      <JsonLd
        data={serviceJsonLd(SITE_URL, {
          name: AI_TITLE,
          path: AI_PATH,
          description: AI_DESCRIPTION,
          serviceType: ["Machine learning", "Speech recognition", "Computer vision", "Language models"],
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(SITE_URL, [
          { name: "Home", path: "" },
          { name: "Services", path: "/services" },
          { name: AI_TITLE, path: AI_PATH },
        ])}
      />

      <section className="container-default pt-12">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-black/50 dark:text-white/50">
          <Brain className="h-4 w-4" /> {AI_TITLE}
        </p>
        <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold leading-tight text-black dark:text-white sm:text-5xl">
          AI that speaks our languages and runs where the work is.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-black/80 dark:text-white/80">{AI_INTRO}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={enquiry} target="_blank" rel="noreferrer" className="btn-primary">
            <MessageCircle className="h-4 w-4" /> Talk about a project
          </a>
          <a href={mail} className="btn-secondary">
            <Mail className="h-4 w-4" /> Email us
          </a>
        </div>
        <ul className="mt-8 flex flex-wrap gap-2">
          {CAPABILITIES.map((c) => (
            <li key={c.slug}>
              <a
                href={`#${c.slug}`}
                className="inline-flex rounded-full border border-black/12 px-4 py-2 text-sm text-black hover:border-black/40 dark:border-white/15 dark:text-white dark:hover:border-white/40"
              >
                {c.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {CAPABILITIES.map((c) => (
        <section key={c.slug} id={c.slug} className="container-default section-shell scroll-mt-24">
          <h2 className="font-display text-3xl font-semibold text-black dark:text-white">{c.title}</h2>
          <p className={`mt-3 max-w-3xl ${body}`}>{c.summary}</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {c.products.map((slug) => {
              const p = productBySlug(slug);
              if (p === undefined) return null;
              return (
                <li key={slug}>
                  <Link
                    href={`/products/${slug}`}
                    className={`${card} flex h-full flex-col gap-2 transition hover:border-black/30 dark:hover:border-white/40`}
                  >
                    <span className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
                      Product · {p.sector}
                    </span>
                    <span className={heading}>{p.name}</span>
                    <span className={`text-sm ${body}`}>{p.tagline}</span>
                  </Link>
                </li>
              );
            })}
            {c.portfolio.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/portfolio/${p.slug}`}
                  className={`${card} flex h-full flex-col gap-2 transition hover:border-black/30 dark:hover:border-white/40`}
                >
                  <span className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Portfolio</span>
                  <span className={heading}>{p.title}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm text-gold-ink">
                    Read the case <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="container-default section-shell">
        <h2 className="font-display text-3xl font-semibold text-black dark:text-white">How a project runs</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {AI_STEPS.map((s, i) => (
            <li key={s.title} className={card}>
              <span className="font-display text-sm text-gold-ink">Step {i + 1}</span>
              <h3 className={`mt-2 ${heading}`}>{s.title}</h3>
              <p className={`mt-2 text-sm ${body}`}>{s.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-default">
        <div className={`${card} flex flex-wrap items-center justify-between gap-6 p-8`}>
          <div className="max-w-xl">
            <p className="font-display text-2xl text-black dark:text-white">Want to learn to build this?</p>
            <ul className="mt-3 space-y-1">
              {AI_LEARN.map((l) => (
                <li key={l.href} className={`text-sm ${body}`}>
                  <Link href={l.href} className="text-black underline underline-offset-4 dark:text-white">
                    {l.label}
                  </Link>
                  : {l.detail}
                </li>
              ))}
            </ul>
          </div>
          <a href={enquiry} target="_blank" rel="noreferrer" className="btn-primary">
            <MessageCircle className="h-4 w-4" /> Talk about a project
          </a>
        </div>
      </section>
    </main>
  );
}
