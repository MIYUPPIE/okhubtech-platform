import type { Metadata } from "next";

import HeroShowcase, { HeroSideClips } from "@/components/home/HeroShowcase";
import HomePage from "@/components/home/HomePage";
import JsonLd from "@/components/JsonLd";
import OfficeStage from "@/components/office3d/OfficeStage";
import ProjectCarousel from "@/components/ProjectCarousel";
import RegistrationBand from "@/components/registration/RegistrationBand";
import { getContent } from "@/lib/content";
import { whatsappLink } from "@/lib/contact";
import { fillTokens } from "@/lib/home";
import { homeFacts } from "@/lib/home-facts";
import { bootcampRegistration } from "@/lib/registration";
import { faqJsonLd, localBusinessJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/**
 * The front door.
 *
 * Built to convert: every visitor is a buyer, a learner, a school or a
 * partner, and each gets a lane with its own call to action in the first
 * screen. CCTV and access control has its own band because it is a service
 * people search for and pay for this week.
 *
 * All the copy is the "home" content document: edited in the admin, pulled
 * at build time when it passes scripts/verify-home.mjs, else lib/home.ts.
 * Every price and count is computed from the same content the other pages
 * use (lib/home-facts.ts), so it can never claim more than is on file.
 *
 * The 3D office stays: `OfficeStage` renders its six station links as
 * ordinary server markup, so the page works with WebGL, without it, and in a
 * crawler.
 */

const home = getContent("home");
const security = getContent("security").data;
const { facts, counts } = homeFacts({
  kits: getContent("kits").data,
  products: getContent("products").data,
  bootcamp: getContent("bootcamp-projects").data,
  portfolio: getContent("portfolio").data,
  courses: security.COURSES,
});

/** The enrolling cohort, read from the same bootcamp document /bootcamp is built from. */
const cohort = bootcampRegistration(getContent("bootcamp").data);

const OG_IMAGE = "/media/brand/og-image.png";
const { title, description } = home.data.seo;

export const metadata: Metadata = {
  // `absolute` opts out of the root layout's "%s | OKHub Technology" template:
  // the homepage is the one page where a brand-first title is the convention.
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "OKHub Technology",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "OKHub Technology" }],
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
};

const OFFERS_FOR_SCHEMA = [
  { name: "CCTV and access control installation", path: "/services/cctv-surveillance" },
  { name: "CCTV and access control training", path: "/services/cctv-surveillance" },
  { name: "4IR Bootcamp: robotics and AI training", path: "/bootcamp" },
  { name: "Robotics and AI lab for secondary schools", path: "/schools" },
  { name: "Robotics kits", path: "/kits" },
  { name: "NFC business cards and tags", path: "/nfc" },
  ...home.data.practices.items.map((p) => ({ name: p.label, path: p.href })),
];

const FAQ = home.data.faq.items.map((f) => ({ q: f.q, a: fillTokens(f.a, facts) }));

export default function Home() {
  return (
    <>
      <JsonLd data={localBusinessJsonLd(SITE_URL, OFFERS_FOR_SCHEMA)} />
      <JsonLd data={faqJsonLd(FAQ)} />
      <HomePage
        initial={home}
        facts={facts}
        counts={counts}
        tracks={security.SECURITY_TRACKS}
        quoteWhatsapp={whatsappLink("Hello OKHub, I would like a quote.")}
        showcase={<HeroShowcase />}
        clips={<HeroSideClips />}
        office={<OfficeStage />}
        carousel={<ProjectCarousel />}
        registration={
          <RegistrationBand
            bootcamp={cohort}
            eyebrowText="Registration open"
            title="Build with us this year."
            intro={`The ${cohort.name} ${cohort.intake} is enrolling now for ages ${cohort.ageRange}. The Engineering Family Challenge is for engineering, technology, technician and craft students.`}
          />
        }
      />
    </>
  );
}
