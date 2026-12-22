import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Cctv, GraduationCap, Mail, MessageCircle, ShoppingCart, Wrench } from "lucide-react";

import { EMAIL, whatsappLink } from "@/lib/contact";
import {
  COURSES,
  EQUIPMENT,
  INSTALL_STEPS,
  QUOTE_CHECKLIST,
  RELATED,
  SECURITY_TRACKS,
  SERVICE_TITLE,
  type SecurityTrackId,
} from "@/lib/security";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, courseJsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "CCTV and access control installation, equipment and training in Ibadan, Nigeria. Site survey, supply, install and handover, plus installer and operator courses.";
const PATH = "/services/cctv-surveillance";

export const metadata: Metadata = pageMetadata({
  path: "/services/cctv-surveillance",
  title: SERVICE_TITLE,
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "CCTV and access control at OKHub",
});

const ICONS: Record<SecurityTrackId, typeof GraduationCap> = {
  training: GraduationCap,
  purchase: ShoppingCart,
  installation: Wrench,
};

const track = (id: SecurityTrackId) => {
  const t = SECURITY_TRACKS.find((x) => x.id === id);
  if (t === undefined) throw new Error(`lib/security.ts has no "${id}" track`);
  return t;
};

const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

const card = "rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5";
const body = "text-black/70 dark:text-white/70";
const heading = "font-display text-xl font-semibold text-black dark:text-white";
const bullet = <span aria-hidden className="text-gold-ink">&bull;</span>;

function TrackHeader({ id }: { id: SecurityTrackId }) {
  const t = track(id);
  const Icon = ICONS[id];
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <p className="section-heading flex items-center gap-2">
          <Icon className="h-4 w-4" /> {t.title}
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold text-black dark:text-white">{t.tagline}</h2>
        <p className={`mt-4 ${body}`}>{t.summary}</p>
        <ul className="mt-4 space-y-2">
          {t.points.map((p) => (
            <li key={p} className={`flex gap-2 text-sm ${body}`}>
              {bullet}
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-3">
        <a href={whatsappLink(t.enquiry)} target="_blank" rel="noreferrer" className="btn-primary">
          <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
        </a>
        <a href={mail(`CCTV and access control ${t.title.toLowerCase()}`)} className="btn-secondary">
          <Mail className="h-4 w-4" /> Email us
        </a>
      </div>
    </div>
  );
}

export default function CctvAccessControlPage() {
  return (
    <main className="pb-16">
      <JsonLd
        data={serviceJsonLd(SITE_URL, {
          name: SERVICE_TITLE,
          path: PATH,
          description: DESCRIPTION,
          serviceType: ["CCTV installation", "Access control installation", "Security equipment supply", "CCTV training"],
        })}
      />
      {COURSES.map((c) => (
        <JsonLd
          key={c.slug}
          data={courseJsonLd(SITE_URL, {
            name: `CCTV and access control ${c.title.toLowerCase()}`,
            description: `${c.audience} ${c.outcome}`,
            path: `${PATH}/#training`,
          })}
        />
      ))}
      <JsonLd
        data={breadcrumbJsonLd(SITE_URL, [
          { name: "Home", path: "" },
          { name: "Services", path: "/services" },
          { name: SERVICE_TITLE, path: PATH },
        ])}
      />
      {/* ---------------------------------------------------------------- hero */}
      <section className="container-default pt-12">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-black/50 dark:text-white/50">
          <Cctv className="h-4 w-4" /> {SERVICE_TITLE}
        </p>
        <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold leading-tight text-black dark:text-white sm:text-5xl">
          Cameras that record what matters. Doors that open for the right people.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-black/80 dark:text-white/80">
          We train the people who install and run CCTV and access control, supply the equipment, and
          install complete systems. Take one, or all three.
        </p>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {SECURITY_TRACKS.map((t) => {
            const Icon = ICONS[t.id];
            return (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  className={`${card} flex h-full flex-col gap-3 transition-colors hover:border-black/30 dark:hover:border-white/40`}
                >
                  <Icon className="h-7 w-7" style={{ color: "var(--gold-ink)" }} />
                  <h2 className={heading}>{t.title}</h2>
                  <p className={`text-sm ${body}`}>{t.tagline}</p>
                  <span className="mt-auto flex items-center gap-1 text-sm text-gold-ink">
                    Details <ArrowRight className="h-4 w-4" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------------------ training */}
      <section id="training" className="container-default section-shell scroll-mt-24">
        <TrackHeader id="training" />
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {COURSES.map((c) => (
            <article key={c.slug} className={card}>
              <h3 className={heading}>{c.title}</h3>
              <p className={`mt-1 text-sm ${body}`}>{c.audience}</p>
              <ol className="mt-4 space-y-2">
                {c.modules.map((m, i) => (
                  <li key={m} className={`flex gap-3 text-sm ${body}`}>
                    <span className="font-display text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                    {m}
                  </li>
                ))}
              </ol>
              <p className="mt-5 border-t border-black/10 pt-4 text-sm text-black dark:border-white/10 dark:text-white">
                <span className="font-medium">By the end: </span>
                {c.outcome}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-xs text-black/50 dark:text-white/50">
          Dates, length and fees are set per group. Tell us how many people and which course.
        </p>
      </section>

      {/* ------------------------------------------------------------ purchase */}
      <section id="purchase" className="container-default section-shell scroll-mt-24">
        <TrackHeader id="purchase" />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {EQUIPMENT.map((g) => (
            <div key={g.slug} className={card}>
              <h3 className={heading}>{g.title}</h3>
              <ul className="mt-4 space-y-2">
                {g.items.map((it) => (
                  <li key={it} className={`flex gap-2 text-sm ${body}`}>
                    {bullet}
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-black/50 dark:text-white/50">
          No prices online: equipment prices follow the exchange rate, so every list is quoted on the day.
        </p>
      </section>

      {/* -------------------------------------------------------- installation */}
      <section id="installation" className="container-default section-shell scroll-mt-24">
        <TrackHeader id="installation" />
        <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {INSTALL_STEPS.map((s, i) => (
            <li key={s.title} className={card}>
              <span className="font-display text-sm text-gold-ink">Step {i + 1}</span>
              <h3 className={`mt-2 ${heading}`}>{s.title}</h3>
              <p className={`mt-2 text-sm ${body}`}>{s.detail}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-12 font-display text-2xl font-semibold text-black dark:text-white">
          Make the cameras do more
        </h3>
        <ul className="mt-6 grid gap-5 md:grid-cols-2">
          {RELATED.map((r) => (
            <li key={r.href}>
              <Link
                href={r.href}
                className={`${card} flex h-full flex-col gap-2 transition-colors hover:border-black/30 dark:hover:border-white/40`}
              >
                <span className={heading}>{r.label}</span>
                <span className={`text-sm ${body}`}>{r.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ----------------------------------------------------------------- CTA */}
      <section className="container-default">
        <div className={`${card} grid gap-8 p-8 lg:grid-cols-[1fr_auto] lg:items-center`}>
          <div>
            <p className="font-display text-2xl text-black dark:text-white">Get a quote</p>
            <p className={`mt-2 ${body}`}>Send us what you can of this list and we will come back with a plan and a price.</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {QUOTE_CHECKLIST.map((q) => (
                <li key={q} className={`flex gap-2 text-sm ${body}`}>
                  {bullet}
                  {q}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3 lg:flex-col">
            <a
              href={whatsappLink("Hello OKHub, I would like a quote for CCTV and access control.")}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
            <a href={mail("CCTV and access control quote")} className="btn-secondary">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
