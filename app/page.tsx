import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Cctv,
  GraduationCap,
  Handshake,
  Mail,
  MessageCircle,
  Phone,
  School,
} from "lucide-react";

import JsonLd from "@/components/JsonLd";
import { VideoLoop } from "@/components/media/VideoLoop";
import OfficeStage from "@/components/office3d/OfficeStage";
import ProjectCarousel from "@/components/ProjectCarousel";
import ReelsSection from "@/components/ReelsSection";
import { BOOTCAMP_PROJECTS } from "@/lib/bootcamp";
import { EMAIL, LOCATION, MAILTO, PHONE_DISPLAY, TEL, whatsappLink } from "@/lib/contact";
import { AUDIENCES, HERO, HOME_DESCRIPTION, HOME_TITLE, PRACTICES, SECURITY_BAND, type Audience } from "@/lib/home";
import { DISCOUNT_TIERS, KITS, KIT_PROMISES, naira } from "@/lib/kits";
import { HERO_LOOP } from "@/lib/media";
import { PRICING } from "@/lib/nfc";
import { PRODUCTS } from "@/lib/products";
import { COURSES, SECURITY_TRACKS } from "@/lib/security";
import { faqJsonLd, localBusinessJsonLd } from "@/lib/seo";
import { PORTFOLIO_SLUGS, SITE_URL } from "@/lib/site";

const OG_IMAGE = "/media/brand/og-image.png";

export const metadata: Metadata = {
  // `absolute` opts out of the root layout's "%s | OKHub Technology" template:
  // the homepage is the one page where a brand-first title is the convention.
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "/",
    siteName: "OKHub Technology",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "OKHub Technology" }],
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_DESCRIPTION, images: [OG_IMAGE] },
};

/**
 * The front door.
 *
 * Built to convert: every visitor is a buyer, a learner, a school or a
 * partner, and each gets a lane with its own call to action in the first
 * screen. CCTV and access control has its own band because it is a service
 * people search for and pay for this week.
 *
 * Every number below is computed from a data file, so it changes when the
 * catalogue changes and can never claim more than is on file. The copy lives
 * in lib/home.ts; scripts/verify-home.mjs checks the rendered page.
 *
 * The 3D office stays: `OfficeStage` renders its six station links as
 * ordinary server markup, so the page works with WebGL, without it, and in a
 * crawler.
 */

const kitFrom = Math.min(...KITS.map((k) => k.price));
const nfcFrom = Math.min(...Object.values(PRICING.breaks).flatMap((b) => b.map((x) => x.unit)));
const [topTier] = DISCOUNT_TIERS;
const delivery = KIT_PROMISES.find((p) => p.title === "Delivery")?.detail ?? "";
const payment = KIT_PROMISES.find((p) => p.title === "Payment")?.detail ?? "";
const support = KIT_PROMISES.find((p) => p.title === "Support")?.detail ?? "";
const discounts = [...DISCOUNT_TIERS]
  .reverse()
  .map((t) => `${Math.round(t.rate * 100)}% off ${t.minQty} or more`)
  .join(", ");

const PROOF = [
  { value: PRODUCTS.length, label: "Products you can use today", href: "/products" },
  { value: PORTFOLIO_SLUGS.length, label: "Portfolio projects", href: "/portfolio" },
  { value: KITS.length, label: "Tested robotics kits", href: "/kits" },
  { value: BOOTCAMP_PROJECTS.length, label: "Builds in the current bootcamp", href: "/bootcamp" },
];

const FAQ = [
  {
    q: "Where is OKHub Technology?",
    a: `${LOCATION}. Call or WhatsApp ${PHONE_DISPLAY}, or email ${EMAIL}.`,
  },
  {
    q: "Do you install CCTV and access control?",
    a: "Yes. We survey the site, supply the cameras, recorders, readers and locks, install them, and hand over with every camera view and door tested and your staff trained. Send us the site details for a quote.",
  },
  {
    q: "Can I learn to install CCTV and access control?",
    a: `Yes. We run ${COURSES.map((c) => `an ${c.title.toLowerCase()}`).join(" and ")}, taught on working equipment, at our Ibadan base or on your site.`,
  },
  {
    q: "What do students build in the 4IR Bootcamp?",
    a: `${BOOTCAMP_PROJECTS.map((p) => p.title).join(", ")}.`,
  },
  {
    q: "Do you deliver robotics kits outside Ibadan?",
    a: `Yes. ${delivery} ${payment}`,
  },
  {
    q: "Do schools get a discount on kits?",
    a: `Yes: ${discounts}, counted across the whole order. Schools can also take a full lab pack with teacher training.`,
  },
];

const OFFERS_FOR_SCHEMA = [
  { name: "CCTV and access control installation", path: "/services/cctv-surveillance" },
  { name: "CCTV and access control training", path: "/services/cctv-surveillance" },
  { name: "4IR Bootcamp: robotics and AI training", path: "/bootcamp" },
  { name: "Robotics and AI lab for secondary schools", path: "/schools" },
  { name: "Robotics kits", path: "/kits" },
  { name: "NFC business cards and tags", path: "/nfc" },
  ...PRACTICES.map((p) => ({ name: p.label, path: p.href })),
];

const AUDIENCE_ICONS: Record<Audience["id"], typeof Building2> = {
  business: Building2,
  learners: GraduationCap,
  schools: School,
  partners: Handshake,
};

const quoteWhatsapp = whatsappLink("Hello OKHub, I would like a quote.");
const card = "rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5";
const body = "text-black/70 dark:text-white/70";

export default function Home() {
  return (
    <>
      <JsonLd data={localBusinessJsonLd(SITE_URL, OFFERS_FOR_SCHEMA)} />
      <JsonLd data={faqJsonLd(FAQ)} />

      {/* ---------------------------------------------------------------- hero */}
      <section className="container-default pb-10 pt-12 sm:pt-16">
        <div className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-[#f4f1e8] px-6 py-10 sm:px-10 sm:py-14 lg:px-14 dark:border-white/10 dark:bg-[#090909]">
          <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-black/70 dark:border-white/10 dark:bg-white/5 dark:text-white/70">
                <span className="h-2 w-2 rounded-full bg-gold-primary" aria-hidden="true" />
                {HERO.eyebrow}
              </p>
              <h1 className="mt-6 font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-black dark:text-white">
                {HERO.headline}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-black/70 sm:text-lg dark:text-white/70">
                {HERO.summary}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={HERO.primary.href} className="btn-primary">
                  {HERO.primary.label} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href={HERO.secondary.href} className="btn-secondary">
                  {HERO.secondary.label}
                </Link>
                <a href={quoteWhatsapp} target="_blank" rel="noreferrer" className="btn-secondary">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </div>
            </div>
            <figure className="overflow-hidden rounded-[1.5rem] border border-black/10 bg-black/90 shadow-xl dark:border-white/10">
              <VideoLoop item={HERO_LOOP} />
              <figcaption className="border-t border-black/10 bg-white px-4 py-3 text-xs text-black/60 dark:border-white/10 dark:bg-black dark:text-white/60">
                A practical robotics class at OKHub, Ibadan.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- audiences */}
      <section className="container-default pb-6 pt-6" aria-labelledby="paths">
        <h2 id="paths" className="font-display text-3xl font-semibold text-black dark:text-white">
          What brings you to OKHub?
        </h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {AUDIENCES.map((a) => {
            const Icon = AUDIENCE_ICONS[a.id];
            return (
              <li key={a.id} className={`${card} flex flex-col`}>
                <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
                  <Icon className="h-4 w-4 text-gold-ink" /> {a.kicker}
                </p>
                <h3 className="mt-3 font-display text-xl font-semibold text-black dark:text-white">{a.title}</h3>
                <p className={`mt-2 text-sm ${body}`}>{a.pitch}</p>
                <ul className="mb-6 mt-4 space-y-1.5">
                  {a.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sm text-black underline-offset-4 hover:underline dark:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={a.cta.href} className="btn-primary mt-auto self-start whitespace-nowrap">
                  {a.cta.label} <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------- CCTV & access control */}
      <section className="container-default section-shell" aria-labelledby="security">
        <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-gradient-to-br from-[#fff7d6] via-[#fbf8ee] to-white p-8 text-black sm:p-12 dark:border-white/10 dark:from-[#141414] dark:via-[#0b0b0b] dark:to-[#0b0b0b] dark:text-white">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-black/60 dark:text-white/60">
                <Cctv className="h-4 w-4 text-gold-ink" /> {SECURITY_BAND.kicker}
              </p>
              <h2 id="security" className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                {SECURITY_BAND.title}
              </h2>
              <p className="mt-4 max-w-xl text-black/70 dark:text-white/70">{SECURITY_BAND.summary}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link href={SECURITY_BAND.href} className="btn-primary">
                See CCTV & access control <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={whatsappLink("Hello OKHub, I would like a quote for CCTV and access control.")}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <MessageCircle className="h-4 w-4" /> Quote on WhatsApp
              </a>
            </div>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {SECURITY_TRACKS.map((t) => (
              <li key={t.id}>
                <Link
                  href={`${SECURITY_BAND.href}#${t.id}`}
                  className="flex h-full flex-col gap-2 rounded-2xl border border-black/10 bg-white p-6 transition hover:border-black/30 dark:border-white/12 dark:bg-white/[0.04] dark:hover:border-white/40"
                >
                  <span className="font-display text-lg font-semibold text-gold-ink">{t.title}</span>
                  <span className="text-sm text-black/70 dark:text-white/75">{t.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --------------------------------------------------------------- shop */}
      <section className="container-default pb-6" aria-labelledby="buy">
        <h2 id="buy" className="font-display text-3xl font-semibold text-black dark:text-white">
          Order today
        </h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <Link href="/kits" className={`${card} transition hover:border-black/30 dark:hover:border-white/40`}>
            <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Robotics kits</p>
            <p className="mt-3 font-display text-3xl font-semibold text-black dark:text-white">From {naira(kitFrom)}</p>
            <p className={`mt-2 text-sm ${body}`}>
              {KITS.length} tested kits with a free tutorial. {support} Schools save up to{" "}
              {Math.round((topTier?.rate ?? 0) * 100)}%.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold-ink">
              Shop kits <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/nfc" className={`${card} transition hover:border-black/30 dark:hover:border-white/40`}>
            <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">NFC cards and tags</p>
            <p className="mt-3 font-display text-3xl font-semibold text-black dark:text-white">From {naira(nfcFrom)} each</p>
            <p className={`mt-2 text-sm ${body}`}>
              Tap-to-share business cards, key fobs, stickers and wristbands. Design yours and see the price as you go.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold-ink">
              Design a card <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/services/cctv-surveillance#purchase" className={`${card} transition hover:border-black/30 dark:hover:border-white/40`}>
            <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Security equipment</p>
            <p className="mt-3 font-display text-3xl font-semibold text-black dark:text-white">Quoted to your site</p>
            <p className={`mt-2 text-sm ${body}`}>
              Cameras, recorders, card and fingerprint readers, locks, and backup power, chosen to work together.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold-ink">
              See equipment <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
        <p className="mt-3 text-xs text-black/50 dark:text-white/50">
          Kit and card prices are the current catalogue prices; NFC volume pricing applies to larger orders.
        </p>
      </section>

      {/* -------------------------------------------------------------- proof */}
      <section className="container-default section-shell" aria-label="OKHub in numbers">
        <ul className="grid grid-cols-2 overflow-hidden rounded-2xl border border-black/10 bg-white md:grid-cols-4 dark:border-white/10 dark:bg-[#090909]">
          {PROOF.map((p, i) => (
            <li
              key={p.label}
              className={`${i > 0 ? "border-l border-black/10 dark:border-white/10" : ""} ${i > 1 ? "border-t md:border-t-0" : ""}`}
            >
              <Link href={p.href} className="block px-6 py-6 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                <span className="block font-display text-4xl font-semibold text-black dark:text-white">{p.value}</span>
                <span className="mt-1 block text-xs font-medium uppercase tracking-[0.12em] text-black/55 dark:text-white/55">
                  {p.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------- the office */}
      <section className="container-default pb-2" aria-labelledby="office">
        <h2 id="office" className="font-display text-3xl font-semibold text-black dark:text-white">
          Walk around the office
        </h2>
        <p className={`mt-2 max-w-2xl ${body}`}>
          Every station is a door into part of the business. Click one, or take the tour.
        </p>
      </section>
      <OfficeStage />

      <ProjectCarousel />

      {/* ---------------------------------------------------------- practices */}
      <section className="container-default section-shell" aria-labelledby="practices">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="practices" className="font-display text-3xl font-semibold text-black dark:text-white">
            Everything else we build
          </h2>
          <Link href="/services" className="btn-secondary">
            All services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-6 flex flex-wrap gap-3">
          {PRACTICES.map((p) => (
            <li key={p.href}>
              <Link
                href={p.href}
                className="inline-flex rounded-full border border-black/12 px-4 py-2 text-sm text-black hover:border-black/40 dark:border-white/15 dark:text-white dark:hover:border-white/40"
              >
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <ReelsSection heading="What came off the bench lately." />

      {/* ---------------------------------------------------------------- FAQ */}
      <section className="container-default section-shell" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-3xl font-semibold text-black dark:text-white">
          Questions people ask us
        </h2>
        <dl className="mt-6 grid gap-5 md:grid-cols-2">
          {FAQ.map((f) => (
            <div key={f.q} className={card}>
              <dt className="font-display text-lg font-semibold text-black dark:text-white">{f.q}</dt>
              <dd className={`mt-2 text-sm ${body}`}>{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------------------------------------------------------- CTA */}
      <section className="container-default section-shell">
        <div className="rounded-3xl border border-black/15 bg-gradient-to-br from-white via-gray-50 to-white p-10 text-center shadow-lg dark:border-white/10 dark:from-black dark:via-black dark:to-[#050505] dark:shadow-none">
          <h2 className="font-display text-3xl font-semibold text-black dark:text-white">Tell us what you need.</h2>
          <p className="mx-auto mt-3 max-w-lg text-black/65 dark:text-white/65">
            A site to secure, a team to train, a school lab, or a system to build. One inbox, one number, and
            somebody who answers both.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href={quoteWhatsapp} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
            <a href={TEL} className="btn-secondary">
              <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
            </a>
            <a href={MAILTO} className="btn-secondary">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
          </div>
          <p className="mt-6 text-sm text-black/55 dark:text-white/55">
            Prefer to read first? <Link href="/about" className="underline underline-offset-4">About OKHub</Link>,{" "}
            <Link href="/studio" className="underline underline-offset-4">the build log</Link> or{" "}
            <Link href="/contact" className="underline underline-offset-4">the contact page</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
