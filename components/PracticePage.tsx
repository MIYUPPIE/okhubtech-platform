import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";

import JsonLd from "@/components/JsonLd";
import { EMAIL, whatsappLink } from "@/lib/contact";
import type { Practice, WorkRef } from "@/lib/practices";
import { productBySlug } from "@/lib/products";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/**
 * One practice page (AI, web, data, robotics), rendered from lib/practices.ts.
 *
 * Product cards are looked up by slug, so their names and taglines come from
 * lib/products.ts and cannot drift from the product pages. Portfolio cards use
 * the title the gate has checked against the portfolio page itself.
 */

const card = "rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5";
const body = "text-black/70 dark:text-white/70";
const heading = "font-display text-xl font-semibold text-black dark:text-white";
const linkCard = `${card} flex h-full flex-col gap-2 transition hover:border-black/30 dark:hover:border-white/40`;
const kicker = "text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50";

function WorkCard({ work }: { work: WorkRef }) {
  if (work.kind === "product") {
    const p = productBySlug(work.slug);
    if (p === undefined) return null;
    return (
      <Link href={`/products/${p.slug}`} className={linkCard}>
        <span className={kicker}>Product · {p.sector}</span>
        <span className={heading}>{p.name}</span>
        <span className={`text-sm ${body}`}>{p.tagline}</span>
      </Link>
    );
  }
  return (
    <Link href={`/portfolio/${work.slug}`} className={`${linkCard} overflow-hidden ${work.image ? "p-0" : ""}`}>
      {work.image !== undefined && (
        <span className="relative block h-44 w-full">
          <Image
            src={work.image}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </span>
      )}
      <span className={`flex flex-1 flex-col gap-2 ${work.image ? "p-6 pt-4" : ""}`}>
        <span className={kicker}>{work.technique ?? "Portfolio"}</span>
        <span className={heading}>{work.title}</span>
        {work.summary !== undefined && <span className={`text-sm ${body}`}>{work.summary}</span>}
        <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm text-gold-ink">
          Read the build <ArrowRight className="h-4 w-4" />
        </span>
      </span>
    </Link>
  );
}

export default function PracticePage({ practice }: { practice: Practice }) {
  const enquiry = whatsappLink(practice.enquiry);
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(`${practice.title} project`)}`;

  return (
    <main className="pb-16">
      <JsonLd
        data={serviceJsonLd(SITE_URL, {
          name: practice.title,
          path: practice.path,
          description: practice.description,
          serviceType: practice.serviceType,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(SITE_URL, [
          { name: "Home", path: "" },
          { name: "Services", path: "/services" },
          { name: practice.title, path: practice.path },
        ])}
      />

      <section className="container-default pt-12">
        <p className="text-xs uppercase tracking-[0.35em] text-black/50 dark:text-white/50">{practice.title}</p>
        <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold leading-tight text-black dark:text-white sm:text-5xl">
          {practice.headline}
        </h1>
        <p className="mt-6 max-w-3xl text-lg text-black/80 dark:text-white/80">{practice.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={enquiry} target="_blank" rel="noreferrer" className="btn-primary">
            <MessageCircle className="h-4 w-4" /> Talk about a project
          </a>
          <a href={mail} className="btn-secondary">
            <Mail className="h-4 w-4" /> Email us
          </a>
        </div>
        {practice.groups.length > 1 && (
          <ul className="mt-8 flex flex-wrap gap-2">
            {practice.groups.map((g) => (
              <li key={g.slug}>
                <a
                  href={`#${g.slug}`}
                  className="inline-flex rounded-full border border-black/12 px-4 py-2 text-sm text-black hover:border-black/40 dark:border-white/15 dark:text-white dark:hover:border-white/40"
                >
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {practice.groups.map((g) => (
        <section key={g.slug} id={g.slug} className="container-default section-shell scroll-mt-24">
          <h2 className="font-display text-3xl font-semibold text-black dark:text-white">{g.title}</h2>
          <p className={`mt-3 max-w-3xl ${body}`}>{g.summary}</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {g.work.map((w) => (
              <li key={`${w.kind}-${w.slug}`}>
                <WorkCard work={w} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="container-default section-shell">
        <h2 className="font-display text-3xl font-semibold text-black dark:text-white">{practice.stepsTitle}</h2>
        <ol className={`mt-6 grid gap-5 md:grid-cols-2 ${practice.steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {practice.steps.map((s, i) => (
            <li key={s.title} className={card}>
              <span className="font-display text-sm text-gold-ink">Step {i + 1}</span>
              <h3 className={`mt-2 ${heading}`}>{s.title}</h3>
              <p className={`mt-2 text-sm ${body}`}>{s.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {practice.stack !== undefined && (
        <section className="container-default section-shell">
          <h2 className="font-display text-3xl font-semibold text-black dark:text-white">What we work with</h2>
          <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-2 dark:border-white/10 dark:bg-white/10">
            {practice.stack.map((item) => (
              <div key={item.label} className="bg-white p-4 dark:bg-black">
                <dt className={kicker}>{item.label}</dt>
                <dd className="mt-1 text-black dark:text-white">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="container-default">
        <div className={`${card} flex flex-wrap items-center justify-between gap-6 p-8`}>
          <div className="max-w-2xl">
            <p className="font-display text-2xl text-black dark:text-white">Where next</p>
            <ul className="mt-3 space-y-1">
              {practice.learn.map((l) => (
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
