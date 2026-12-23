"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  ArrowDown,
  BatteryCharging,
  Camera,
  Check,
  DoorClosed,
  HardDrive,
  Mail,
  MessageCircle,
  Package,
} from "lucide-react";

import SectionHeader from "@/components/site/SectionHeader";
import { EMAIL, whatsappLink } from "@/lib/contact";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import type { SecurityContent, SecurityTrackId } from "@/lib/security";

import LinkRows from "./LinkRows";
import ProcessSteps from "./ProcessSteps";
import { body, cardTitle, eyebrow, focusRing, icon, rowNo, rowTitle, rule, stepNo } from "./ui";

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

/** Known equipment groups get their own icon; a group added in the admin gets a box. */
const EQUIPMENT_ICONS: Record<string, typeof Camera> = {
  cameras: Camera,
  recording: HardDrive,
  access: DoorClosed,
  "power-network": BatteryCharging,
};

const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
const quoteText = "Hello OKHub, I would like a quote for CCTV and access control.";

const Tick = () => <Check className={`mt-1 ${icon}`} aria-hidden="true" />;

/** The three tracks as numbered rows, each jumping to its section. */
export function TrackCards() {
  const { SECURITY_TRACKS } = useSecurity();
  return (
    <ul>
      {SECURITY_TRACKS.map((t, i) => (
        <li key={t.id} className={rule}>
          <a
            href={`#${t.id}`}
            className={`group grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-6 gap-y-2 py-7 sm:grid-cols-[4rem_minmax(0,1fr)_auto] lg:grid-cols-[4rem_minmax(0,5fr)_minmax(0,6fr)_auto] ${focusRing}`}
          >
            <span className={rowNo} aria-hidden="true">
              {stepNo(i)}
            </span>
            <h2 className={`${rowTitle} underline-offset-4 group-hover:underline`}>{t.title}</h2>
            <p className={`col-start-2 row-start-2 text-base leading-7 lg:col-start-3 lg:row-start-1 ${body}`}>{t.tagline}</p>
            <span className="col-start-2 row-start-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#0e0e0e] sm:col-start-3 sm:row-start-1 lg:col-start-4 dark:text-white">
              Details
              <ArrowDown className="h-4 w-4 transition group-hover:translate-y-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A track's heading and summary beside its points and its own enquiry buttons. */
export function TrackIntro({ id }: { id: SecurityTrackId }) {
  const { SECURITY_TRACKS } = useSecurity();
  const t = SECURITY_TRACKS.find((x) => x.id === id);
  if (t === undefined) return null;
  return (
    <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <SectionHeader id={`${id}-title`} eyebrow={t.title} title={t.tagline} intro={t.summary} />
      </div>
      <div className="lg:col-span-6 lg:col-start-7 lg:pt-8">
        <ul>
          {t.points.map((p) => (
            <li key={p} className={`flex gap-4 py-4 text-base leading-7 ${body} ${rule}`}>
              <Tick />
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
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

/** The installer and operator courses, side by side, modules as numbered rows. */
export function Courses() {
  const { COURSES } = useSecurity();
  return (
    <div className="mt-16 grid gap-x-12 gap-y-16 lg:grid-cols-2">
      {COURSES.map((c) => (
        <article key={c.slug} className="flex flex-col">
          <header>
            <p className={eyebrow}>{c.modules.length} modules</p>
            <h3 className={`mt-3 ${rowTitle}`}>{c.title}</h3>
            <p className={`mt-3 text-base leading-7 ${body}`}>{c.audience}</p>
          </header>
          <ol className="mt-8">
            {c.modules.map((m, i) => (
              <li key={m} className={`grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 py-3.5 text-base leading-7 text-[#0e0e0e] dark:text-white ${rule}`}>
                <span className={rowNo}>{stepNo(i)}</span>
                {m}
              </li>
            ))}
          </ol>
          <p className={`mt-6 text-base leading-7 ${body}`}>
            <span className="font-semibold text-[#0e0e0e] dark:text-white">By the end: </span>
            {c.outcome}
          </p>
        </article>
      ))}
    </div>
  );
}

/** What we supply: the equipment groups two by two, items under hairlines. */
export function Equipment() {
  const { EQUIPMENT } = useSecurity();
  return (
    <div className="mt-16 grid gap-x-12 gap-y-14 md:grid-cols-2">
      {EQUIPMENT.map((g) => {
        const Icon = EQUIPMENT_ICONS[g.slug] ?? Package;
        return (
          <div key={g.slug}>
            <div className="flex items-center gap-3">
              <Icon className={icon} aria-hidden="true" />
              <h3 className={cardTitle}>{g.title}</h3>
            </div>
            <ul className="mt-5">
              {g.items.map((it) => (
                <li key={it} className={`py-3.5 text-base leading-7 ${body} ${rule}`}>
                  {it}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** Survey to support, as numbered rows. */
export function InstallSteps() {
  const { INSTALL_STEPS } = useSecurity();
  return <ProcessSteps steps={INSTALL_STEPS} />;
}

/** Our own products that sit on top of a camera system. */
export function Related() {
  const { RELATED } = useSecurity();
  if (RELATED.length === 0) return null;
  return (
    <div className="mt-20">
      <h3 className={cardTitle}>Make the cameras do more</h3>
      <LinkRows links={RELATED} className="mt-6" />
    </div>
  );
}

/** The closing quote panel: what to send us, and where to send it. */
export function QuotePanel() {
  const { QUOTE_CHECKLIST } = useSecurity();
  return (
    <div className="grid gap-x-6 gap-y-10 border-t border-[#d6d6d1] pt-16 lg:grid-cols-12 dark:border-white/10">
      <div className="lg:col-span-5">
        <p className={eyebrow}>Get a quote</p>
        <h2
          id="quote-title"
          className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
        >
          Send us what you can of this list.
        </h2>
        <p className={`mt-4 text-lg ${body}`}>We will come back with a plan and a price.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={whatsappLink(quoteText)} target="_blank" rel="noreferrer" className="btn-primary">
            <MessageCircle className="h-4 w-4" /> WhatsApp us
          </a>
          <a href={mail("CCTV and access control quote")} className="btn-secondary">
            <Mail className="h-4 w-4" /> {EMAIL}
          </a>
        </div>
      </div>
      <ul className="lg:col-span-6 lg:col-start-7">
        {QUOTE_CHECKLIST.map((q) => (
          <li key={q} className={`flex gap-4 py-4 text-base leading-7 ${body} ${rule}`}>
            <Tick />
            {q}
          </li>
        ))}
      </ul>
    </div>
  );
}
