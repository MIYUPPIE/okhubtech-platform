import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Handshake,
  Mail,
  MessageCircle,
  Phone,
  School,
} from "lucide-react";

import HeroShowcase, { HeroSideClips } from "@/components/home/HeroShowcase";
import JsonLd from "@/components/JsonLd";
import OfficeStage from "@/components/office3d/OfficeStage";
import ProjectCarousel from "@/components/ProjectCarousel";
import ReelsSection from "@/components/ReelsSection";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { BOOTCAMP_PROJECTS } from "@/lib/bootcamp";
import { EMAIL, LOCATION, MAILTO, PHONE_DISPLAY, TEL, whatsappLink } from "@/lib/contact";
import { AUDIENCES, HERO, HOME_DESCRIPTION, HOME_TITLE, PRACTICES, SECURITY_BAND, type Audience } from "@/lib/home";
import { DISCOUNT_TIERS, KITS, KIT_PROMISES, naira } from "@/lib/kits";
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

// Industrial clarity (docs/design/industrial-clarity.md): hairline rules,
// ink text, gold only on the primary button.
const rule = "border-[#d6d6d1] dark:border-white/10";
const ink = "text-[#0e0e0e] dark:text-white";
const body = "text-black/70 dark:text-white/70";
const muted = "text-black/50 dark:text-white/50";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
const rowTitle = `font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl ${ink}`;
const textLink = `inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline ${ink}`;
const num = (i: number) => String(i + 1).padStart(2, "0");

export default function Home() {
  return (
    <>
      <JsonLd data={localBusinessJsonLd(SITE_URL, OFFERS_FOR_SCHEMA)} />
      <JsonLd data={faqJsonLd(FAQ)} />

      {/* ---------------------------------------------------------------- hero */}
      <PageHero
        eyebrow={HERO.eyebrow}
        title={HERO.headline}
        intro={HERO.summary}
        actions={
          <>
            <Link href={HERO.primary.href} className="btn-primary">
              {HERO.primary.label} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={HERO.secondary.href} className="btn-secondary">
              {HERO.secondary.label}
            </Link>
            <a href={quoteWhatsapp} target="_blank" rel="noreferrer" className="btn-secondary">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </>
        }
        aside={<HeroShowcase />}
      >
        <div className="mt-14">
          <HeroSideClips />
        </div>
      </PageHero>

      {/* ----------------------------------------------------------- audiences */}
      <section className="container-default section-shell" aria-labelledby="paths">
        <SectionHeader id="paths" title="What brings you to OKHub?" />
        <ul className={`mt-12 border-b ${rule}`}>
          {AUDIENCES.map((a, i) => {
            const Icon = AUDIENCE_ICONS[a.id];
            return (
              <li key={a.id} className={`grid gap-x-6 gap-y-6 border-t py-10 lg:grid-cols-12 ${rule}`}>
                <span className={`text-sm tabular-nums lg:col-span-1 lg:pt-1 ${muted}`}>{num(i)}</span>
                <div className="lg:col-span-6">
                  <p className={`flex items-center gap-2 ${eyebrow}`}>
                    <Icon className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" /> {a.kicker}
                  </p>
                  <h3 className={`mt-3 ${rowTitle}`}>{a.title}</h3>
                  <p className={`mt-3 max-w-xl text-lg ${body}`}>{a.pitch}</p>
                </div>
                <div className="flex flex-col items-start gap-6 lg:col-span-5">
                  <ul className="space-y-2">
                    {a.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className={`text-base underline-offset-4 hover:underline ${ink}`}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={a.cta.href} className="btn-secondary whitespace-nowrap">
                    {a.cta.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------- CCTV & access control */}
      <section className="container-default section-shell" aria-labelledby="security">
        <div className="grid gap-x-6 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              id="security"
              eyebrow={SECURITY_BAND.kicker}
              title={SECURITY_BAND.title}
              intro={SECURITY_BAND.summary}
            />
            <div className="mt-8 flex flex-wrap gap-3">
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
          <div className="lg:col-span-7 lg:pt-8">
            <ul className={`border-b ${rule}`}>
              {SECURITY_TRACKS.map((t, i) => (
                <li key={t.id}>
                  <Link
                    href={`${SECURITY_BAND.href}#${t.id}`}
                    className={`group grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 border-t py-7 sm:grid-cols-[4rem_1fr_auto] ${rule}`}
                  >
                    <span className={`text-sm tabular-nums ${muted}`}>{num(i)}</span>
                    <span>
                      <span className={`block ${rowTitle} group-hover:underline group-hover:underline-offset-4`}>{t.title}</span>
                      <span className={`mt-2 block text-base ${body}`}>{t.tagline}</span>
                    </span>
                    <ArrowRight
                      className="hidden h-5 w-5 text-black/60 transition-transform group-hover:translate-x-1 sm:block dark:text-white/60"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- shop */}
      <section className="container-default section-shell" aria-labelledby="buy">
        <SectionHeader id="buy" title="Order today" />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {[
            {
              href: "/kits",
              kicker: "Robotics kits",
              price: `From ${naira(kitFrom)}`,
              text: `${KITS.length} tested kits with a free tutorial. ${support} Schools save up to ${Math.round((topTier?.rate ?? 0) * 100)}%.`,
              cta: "Shop kits",
            },
            {
              href: "/nfc",
              kicker: "NFC cards and tags",
              price: `From ${naira(nfcFrom)} each`,
              text: "Tap-to-share business cards, key fobs, stickers and wristbands. Design yours and see the price as you go.",
              cta: "Design a card",
            },
            {
              href: "/services/cctv-surveillance#purchase",
              kicker: "Security equipment",
              price: "Quoted to your site",
              text: "Cameras, recorders, card and fingerprint readers, locks, and backup power, chosen to work together.",
              cta: "See equipment",
            },
          ].map((o) => (
            <Link key={o.href} href={o.href} className="group block h-full">
              <SpotlightCard className="flex h-full flex-col">
                <p className={eyebrow}>{o.kicker}</p>
                <p className={`mt-4 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl ${ink}`}>{o.price}</p>
                <p className={`mt-3 text-base ${body}`}>{o.text}</p>
                <span className={`mt-auto pt-8 text-base ${textLink}`}>
                  {o.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </SpotlightCard>
            </Link>
          ))}
        </div>
        <p className={`mt-5 text-sm ${muted}`}>
          Kit and card prices are the current catalogue prices; NFC volume pricing applies to larger orders.
        </p>
      </section>

      {/* -------------------------------------------------------------- proof */}
      <section className="container-default section-shell" aria-label="OKHub in numbers">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {PROOF.map((p) => (
            <li key={p.label} className={`border-t ${rule}`}>
              <Link href={p.href} className="group block pt-6">
                <span
                  className={`block font-display text-[clamp(3rem,6vw,4.5rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums ${ink}`}
                >
                  {p.value}
                </span>
                <span className={`mt-4 block text-base group-hover:underline group-hover:underline-offset-4 ${body}`}>
                  {p.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------- the office */}
      <section className="container-default pb-10 pt-24" aria-labelledby="office">
        <SectionHeader
          id="office"
          title="Walk around the office"
          intro="Every station is a door into part of the business. Click one, or take the tour."
        />
      </section>
      <OfficeStage />

      <ProjectCarousel />

      {/* ---------------------------------------------------------- practices */}
      <section className="container-default section-shell" aria-labelledby="practices">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-8 lg:col-span-4">
            <SectionHeader id="practices" title="Everything else we build" />
            <Link href="/services" className="btn-secondary">
              All services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="grid gap-x-8 md:grid-cols-2 lg:col-span-8">
            {PRACTICES.map((p, i) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className={`group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 border-t py-5 ${rule}`}
                >
                  <span className={`text-sm tabular-nums ${muted}`}>{num(i)}</span>
                  <span
                    className={`font-display text-xl font-semibold tracking-[-0.02em] group-hover:underline group-hover:underline-offset-4 ${ink}`}
                  >
                    {p.label}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 self-center text-black/50 transition-transform group-hover:translate-x-1 dark:text-white/50"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ReelsSection heading="What came off the bench lately." />

      {/* ---------------------------------------------------------------- FAQ */}
      <section className="container-default section-shell" aria-labelledby="faq">
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader id="faq" title="Questions people ask us" />
          </div>
          <dl className={`border-b lg:col-span-8 ${rule}`}>
            {FAQ.map((f) => (
              <div key={f.q} className={`border-t py-7 ${rule}`}>
                <dt className={`font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl ${ink}`}>{f.q}</dt>
                <dd className={`mt-3 max-w-2xl text-base ${body}`}>{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------------------------------------------------------- CTA */}
      <CtaPanel
        title="Tell us what you need."
        body={
          <>
            A site to secure, a team to train, a school lab, or a system to build. One inbox, one number, and
            somebody who answers both.
            <span className="mt-6 block text-base text-white/60">
              Prefer to read first?{" "}
              <Link href="/about" className="text-white underline underline-offset-4">
                About OKHub
              </Link>
              ,{" "}
              <Link href="/studio" className="text-white underline underline-offset-4">
                the build log
              </Link>{" "}
              or{" "}
              <Link href="/contact" className="text-white underline underline-offset-4">
                the contact page
              </Link>
              .
            </span>
          </>
        }
        actions={
          <>
            <a href={quoteWhatsapp} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
            <a href={TEL} className="btn-secondary">
              <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
            </a>
            <a href={MAILTO} className="btn-secondary">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
          </>
        }
      />
    </>
  );
}
