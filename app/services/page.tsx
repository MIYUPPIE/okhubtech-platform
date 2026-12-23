import type { Metadata } from "next";
import Link from "next/link";
import {
  ActivitySquare,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Brain,
  Globe,
  Layers3,
  LineChart,
  Mail,
  MessageCircle,
  Network,
  Plane,
  ShieldCheck,
  Video,
  Zap,
} from "lucide-react";

import ECommerceSection from "@/components/ECommerceSection";
import JsonLd from "@/components/JsonLd";
import FeaturedServiceTile from "@/components/services/FeaturedServiceTile";
import { bentoSpan, body } from "@/components/services/ui";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import { EMAIL, whatsappLink } from "@/lib/contact";
import { getContent } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "CCTV and access control, AI, data, web, robotics, drones, computer vision, solar, cybersecurity, networking and digital marketing from OKHub Technology, Ibadan.";

export const metadata: Metadata = pageMetadata({
  path: "/services",
  title: "Services",
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "OKHub services",
});

/**
 * The services index, as a bento grid.
 *
 * CCTV and access control gets the large tile with the gate-pass film; the
 * four practices (whose work is on file in lib/practices.ts) get wide tiles
 * that list their groups of work; the remaining services share the last
 * rows. Every title, line and link below is the copy the index already had;
 * the group names and track names are read from the build-time content.
 *
 * Keep each entry's `title`, `description` and `href` on consecutive lines:
 * scripts/verify-security.mjs reads the CCTV entry from this source.
 */
const services = [
  {
    title: "Web Design & Development",
    description: "Immersive, high-performance web ecosystems.",
    href: "/services/web-design-development",
    icon: Globe,
  },
  {
    title: "Data Analytics & Science",
    description: "Make informed decisions from complex signals.",
    href: "/services/data-analytics-science",
    icon: LineChart,
  },
  {
    title: "AI & Machine Learning",
    description: "Automation, prediction, and optimization.",
    href: "/services/ai-machine-learning",
    icon: Brain,
  },
  {
    title: "3D Technologies",
    description: "Design, prototyping, and manufacturing.",
    href: "/services/3d-technologies",
    icon: Layers3,
  },
  {
    title: "Robotics & Automation",
    description: "Intelligent machines for industry.",
    href: "/services/robotics-automation",
    icon: Bot,
  },
  {
    title: "Drone Technology",
    description: "Aerial intelligence + training.",
    href: "/services/drone-technology",
    icon: Plane,
  },
  {
    title: "CCTV & Access Control",
    description: "Training, purchase and installation.",
    href: "/services/cctv-surveillance",
    icon: Video,
  },
  {
    title: "Renewable Energy",
    description: "Sustainable infrastructure.",
    href: "/services/renewable-energy",
    icon: Zap,
  },
  {
    title: "Cybersecurity",
    description: "Secure-by-design posture.",
    href: "/services/cybersecurity",
    icon: ShieldCheck,
  },
  {
    title: "Networking",
    description: "Reliable connectivity.",
    href: "/services/networking",
    icon: Network,
  },
  {
    title: "Digital Marketing",
    description: "Data-backed storytelling.",
    href: "/services/digital-marketing",
    icon: ActivitySquare,
  },
];

type Service = (typeof services)[number];

const CCTV_HREF = "/services/cctv-surveillance";
const practices = getContent("practices").data;
const tracks = getContent("security").data.SECURITY_TRACKS;
const groupsOf = (href: string) => practices.find((p) => p.path === href)?.groups ?? [];

const featured = services.find((s) => s.href === CCTV_HREF);
const practiceTiles = services.filter((s) => groupsOf(s.href).length > 0);
const otherTiles = services.filter((s) => s.href !== CCTV_HREF && groupsOf(s.href).length === 0);

/**
 * On wide screens the first two tiles sit beside the featured one (it spans
 * two columns and two rows); the rest get bento spans so no row ends short.
 */
const BESIDE_FEATURED = featured === undefined ? 0 : 2;
const tileCount = practiceTiles.length + otherTiles.length;
const spanAt = (i: number) => (i < BESIDE_FEATURED ? "" : bentoSpan(i - BESIDE_FEATURED, tileCount - BESIDE_FEATURED));

const linkFrame = "group block h-full rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary";

function TileHead({ service }: { service: Service }) {
  const Icon = service.icon;
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="grid h-11 w-11 place-items-center rounded-2xl border border-black/10 bg-[#f4f1e8] dark:border-white/10 dark:bg-white/5">
        <Icon className="h-5 w-5 text-gold-ink" aria-hidden="true" />
      </span>
      <ArrowUpRight
        className="h-5 w-5 text-black/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-ink motion-reduce:transition-none dark:text-white/30"
        aria-hidden="true"
      />
    </div>
  );
}

export default function ServicesPage() {
  const quote = whatsappLink("Hello OKHub, I would like to talk about a project.");

  return (
    <div className="pb-16">
      <JsonLd
        data={breadcrumbJsonLd(SITE_URL, [
          { name: "Home", path: "" },
          { name: "Services", path: "/services" },
        ])}
      />

      <PageHero
        eyebrow="Services"
        title="What we do"
        intro={DESCRIPTION}
        actions={
          <>
            <a href={quote} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
            <a href={`mailto:${EMAIL}`} className="btn-secondary">
              <Mail className="h-4 w-4" /> Email us
            </a>
          </>
        }
      >
        <ul className="mt-8 flex flex-wrap gap-2">
          {services.map((s) => (
            <li key={s.href}>
              <a
                href={`#${s.href.replace("/services/", "")}`}
                className="inline-flex rounded-full border border-black/12 bg-white/70 px-3.5 py-1.5 text-sm text-black transition hover:border-black/40 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-white/40"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="container-default pb-20 pt-6" aria-labelledby="all-services">
        <SectionHeader id="all-services" eyebrow={`${services.length} services`} title="Pick a service" />

        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featured !== undefined && (
            <li id={featured.href.replace("/services/", "")} className="scroll-mt-24 md:col-span-2 lg:row-span-2">
              <FeaturedServiceTile
                title={featured.title}
                description={featured.description}
                href={featured.href}
                tracks={tracks.map((t) => t.title)}
              />
            </li>
          )}

          {practiceTiles.map((s, i) => (
            <li key={s.href} id={s.href.replace("/services/", "")} className={`scroll-mt-24 ${spanAt(i)}`}>
              <Link href={s.href} className={linkFrame}>
                <SpotlightCard className="flex h-full flex-col">
                  <TileHead service={s} />
                  <h2 className="mt-6 font-display text-xl font-semibold text-black dark:text-white">{s.title}</h2>
                  <p className={`mt-1 text-sm ${body}`}>{s.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-black/10 pt-4 dark:border-white/10">
                    {groupsOf(s.href).map((g) => (
                      <li
                        key={g.slug}
                        className="rounded-full border border-black/10 px-2.5 py-1 text-xs text-black/70 dark:border-white/10 dark:text-white/70"
                      >
                        {g.title}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              </Link>
            </li>
          ))}

          {otherTiles.map((s, i) => (
            <li key={s.href} id={s.href.replace("/services/", "")} className={`scroll-mt-24 ${spanAt(practiceTiles.length + i)}`}>
              <Link href={s.href} className={linkFrame}>
                <SpotlightCard className="flex h-full flex-col">
                  <TileHead service={s} />
                  <h2 className="mt-6 font-display text-xl font-semibold text-black dark:text-white">{s.title}</h2>
                  <p className={`mt-1 text-sm ${body}`}>{s.description}</p>
                </SpotlightCard>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <ECommerceSection />

      <CtaPanel
        title="Tell us what you need."
        actions={
          <>
            <a href={quote} target="_blank" rel="noreferrer" className="btn-primary">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
            <Link href="/contact" className="btn-secondary">
              Contact page <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />
    </div>
  );
}
