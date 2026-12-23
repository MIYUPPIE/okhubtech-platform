"use client";

import { createContext, useContext, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  BatteryCharging,
  Camera,
  Check,
  DoorClosed,
  GraduationCap,
  HardDrive,
  Mail,
  MessageCircle,
  Package,
  ShoppingCart,
  Wrench,
} from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { EMAIL, whatsappLink } from "@/lib/contact";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import type { SecurityContent, SecurityTrackId } from "@/lib/security";

import ProcessSteps from "./ProcessSteps";
import { body, cardTitle, eyebrow, stepNo } from "./ui";

/**
 * The live half of /services/cctv-surveillance.
 *
 * The page (a server component) owns the layout and the three
 * `<section id=...>` anchors; the pieces here fill them. `SecurityLive` asks
 * the API once for the admin's latest copy and shares it through context, so
 * every piece updates together after load and there is one request, not six.
 * Until then, and whenever the API is down, the build-time copy shows.
 */

const SecurityContext = createContext<SecurityContent | null>(null);

export function SecurityLive({ initial, children }: { initial: Loaded<"security">; children: ReactNode }) {
  const data = useLiveContent(initial);
  return <SecurityContext.Provider value={data}>{children}</SecurityContext.Provider>;
}

function useSecurity(): SecurityContent {
  const data = useContext(SecurityContext);
  if (data === null) throw new Error("CCTV page pieces must sit inside <SecurityLive>");
  return data;
}

const TRACK_ICONS: Record<SecurityTrackId, typeof GraduationCap> = {
  training: GraduationCap,
  purchase: ShoppingCart,
  installation: Wrench,
};

/** Known equipment groups get their own icon; a group added in the admin gets a box. */
const EQUIPMENT_ICONS: Record<string, typeof Camera> = {
  cameras: Camera,
  recording: HardDrive,
  access: DoorClosed,
  "power-network": BatteryCharging,
};

const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
const quoteText = "Hello OKHub, I would like a quote for CCTV and access control.";

const Tick = () => (
  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-primary text-black" aria-hidden="true">
    <Check className="h-3 w-3" strokeWidth={3} />
  </span>
);

/** The three tracks as a row of lit cards, each jumping to its section. */
export function TrackCards() {
  const { SECURITY_TRACKS } = useSecurity();
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {SECURITY_TRACKS.map((t, i) => {
        const Icon = TRACK_ICONS[t.id];
        return (
          <li key={t.id}>
            <a href={`#${t.id}`} className="group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary">
              <SpotlightCard className="flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl border border-black/10 bg-[#f4f1e8] dark:border-white/10 dark:bg-white/5">
                    <Icon className="h-5 w-5 text-gold-ink" aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm text-black/40 dark:text-white/40">{stepNo(i)}</span>
                </div>
                <h2 className={`mt-6 ${cardTitle}`}>{t.title}</h2>
                <p className={`mt-2 text-sm leading-6 ${body}`}>{t.tagline}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-gold-ink">
                  Details
                  <ArrowDown className="h-4 w-4 transition group-hover:translate-y-0.5 motion-reduce:transition-none" aria-hidden="true" />
                </span>
              </SpotlightCard>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** A track's heading, summary, points and its own enquiry buttons. */
export function TrackIntro({ id }: { id: SecurityTrackId }) {
  const { SECURITY_TRACKS } = useSecurity();
  const t = SECURITY_TRACKS.find((x) => x.id === id);
  if (t === undefined) return null;
  const Icon = TRACK_ICONS[id];
  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
      <div>
        <p className={`flex items-center gap-2 ${eyebrow}`}>
          <Icon className="h-4 w-4 text-gold-ink" aria-hidden="true" /> {t.title}
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white">
          {t.tagline}
        </h2>
        <p className={`mt-4 leading-7 ${body}`}>{t.summary}</p>
      </div>
      <div className="rounded-3xl border border-black/10 bg-[#f4f1e8]/70 p-6 dark:border-white/10 dark:bg-white/[0.03]">
        <ul className="space-y-3">
          {t.points.map((p) => (
            <li key={p} className={`flex gap-3 text-sm leading-6 ${body}`}>
              <Tick />
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={whatsappLink(t.enquiry)} target="_blank" rel="noreferrer" className="btn-primary">
            <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
          </a>
          <a href={mail(`CCTV and access control ${t.title.toLowerCase()}`)} className="btn-secondary">
            <Mail className="h-4 w-4" /> Email us
          </a>
        </div>
      </div>
    </div>
  );
}

/** The installer and operator courses, side by side, modules numbered. */
export function Courses() {
  const { COURSES } = useSecurity();
  return (
    <div className="mt-12 grid gap-4 lg:grid-cols-2">
      {COURSES.map((c) => (
        <SpotlightCard key={c.slug} className="flex flex-col">
          <article className="flex h-full flex-col">
            <header>
              <p className={eyebrow}>{c.modules.length} modules</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-black dark:text-white">{c.title}</h3>
              <p className={`mt-1 text-sm ${body}`}>{c.audience}</p>
            </header>
            <ol className="mt-6 divide-y divide-black/5 dark:divide-white/10">
              {c.modules.map((m, i) => (
                <li key={m} className={`flex gap-4 py-2.5 text-sm leading-6 ${body}`}>
                  <span className="w-6 shrink-0 font-display text-gold-ink">{stepNo(i)}</span>
                  {m}
                </li>
              ))}
            </ol>
            <p className="mt-auto rounded-2xl border border-black/10 bg-[#f4f1e8]/70 p-4 text-sm text-black dark:border-white/10 dark:bg-white/[0.04] dark:text-white">
              <span className="font-semibold">By the end: </span>
              {c.outcome}
            </p>
          </article>
        </SpotlightCard>
      ))}
    </div>
  );
}

/** What we supply, one lit card per equipment group. */
export function Equipment() {
  const { EQUIPMENT } = useSecurity();
  const cols = EQUIPMENT.length >= 4 ? "lg:grid-cols-4" : EQUIPMENT.length === 3 ? "lg:grid-cols-3" : "";
  return (
    <div className={`mt-12 grid gap-4 md:grid-cols-2 ${cols}`}>
      {EQUIPMENT.map((g) => {
        const Icon = EQUIPMENT_ICONS[g.slug] ?? Package;
        return (
          <SpotlightCard key={g.slug} className="flex flex-col">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-black/10 bg-[#f4f1e8] dark:border-white/10 dark:bg-white/5">
              <Icon className="h-5 w-5 text-gold-ink" aria-hidden="true" />
            </span>
            <h3 className={`mt-5 ${cardTitle}`}>{g.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {g.items.map((it) => (
                <li key={it} className={`flex gap-2.5 text-sm leading-6 ${body}`}>
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-primary" aria-hidden="true" />
                  {it}
                </li>
              ))}
            </ul>
          </SpotlightCard>
        );
      })}
    </div>
  );
}

/** Survey to support, as a connected track. */
export function InstallSteps() {
  const { INSTALL_STEPS } = useSecurity();
  return <ProcessSteps steps={INSTALL_STEPS} />;
}

/** Our own products that sit on top of a camera system. */
export function Related() {
  const { RELATED } = useSecurity();
  if (RELATED.length === 0) return null;
  return (
    <div className="mt-16">
      <h3 className="font-display text-2xl font-semibold text-black dark:text-white">Make the cameras do more</h3>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {RELATED.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary">
              <SpotlightCard className="flex h-full items-start justify-between gap-4">
                <span>
                  <span className={`block ${cardTitle}`}>{r.label}</span>
                  <span className={`mt-2 block text-sm leading-6 ${body}`}>{r.detail}</span>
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
    </div>
  );
}

/** The closing quote panel: what to send us, and where to send it. */
export function QuotePanel() {
  const { QUOTE_CHECKLIST } = useSecurity();
  return (
    <div className="moving-border rounded-[2rem] p-[1.5px]">
      <div className="relative overflow-hidden rounded-[calc(2rem-1.5px)] bg-gradient-to-br from-white via-gray-50 to-white px-6 py-10 sm:px-10 dark:from-black dark:via-black dark:to-[#050505]">
        <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className={eyebrow}>Get a quote</p>
            <h2 id="quote-title" className="mt-2 font-display text-3xl font-semibold text-black sm:text-4xl dark:text-white">
              Send us what you can of this list.
            </h2>
            <p className={`mt-3 ${body}`}>We will come back with a plan and a price.</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {QUOTE_CHECKLIST.map((q) => (
                <li key={q} className={`flex gap-3 text-sm leading-6 ${body}`}>
                  <Tick />
                  {q}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3 lg:flex-col">
            <a href={whatsappLink(quoteText)} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
            <a href={mail("CCTV and access control quote")} className="btn-secondary">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
