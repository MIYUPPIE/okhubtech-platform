import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MessageCircle } from "lucide-react";

import ECommerceSection from "@/components/ECommerceSection";
import JsonLd from "@/components/JsonLd";
import LeadButton from "@/components/leads/LeadButton";
import FeaturedServiceTile from "@/components/services/FeaturedServiceTile";
import { arrow, body, focusRing, rowNo, rowTitle, rule, stepNo } from "@/components/services/ui";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import { EMAIL } from "@/lib/contact";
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
 * The services index, as numbered rows (docs/design/industrial-clarity.md).
 *
 * CCTV and access control leads as a wide row with its tracks and the
 * gate-pass film; the four practices (whose work is on file in
 * lib/practices.ts) follow, each naming its groups of work; the remaining
 * services close the list. Each row keeps its #slug anchor. Every title, line and link below is the copy the index already had;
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
  },
  {
    title: "Data Analytics & Science",
    description: "Make informed decisions from complex signals.",
    href: "/services/data-analytics-science",
  },
  {
    title: "AI & Machine Learning",
    description: "Automation, prediction, and optimization.",
    href: "/services/ai-machine-learning",
  },
  {
    title: "3D Technologies",
    description: "Design, prototyping, and manufacturing.",
    href: "/services/3d-technologies",
  },
  {
    title: "Robotics & Automation",
    description: "Intelligent machines for industry.",
    href: "/services/robotics-automation",
  },
  {
    title: "Drone Technology",
    description: "Aerial intelligence + training.",
    href: "/services/drone-technology",
  },
  {
    title: "CCTV & Access Control",
    description: "Training, purchase and installation.",
    href: "/services/cctv-surveillance",
  },
  {
    title: "Renewable Energy",
    description: "Sustainable infrastructure.",
    href: "/services/renewable-energy",
  },
  {
    title: "Cybersecurity",
    description: "Secure-by-design posture.",
    href: "/services/cybersecurity",
  },
  {
    title: "Networking",
    description: "Reliable connectivity.",
    href: "/services/networking",
  },
  {
    title: "Digital Marketing",
    description: "Data-backed storytelling.",
    href: "/services/digital-marketing",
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

// The six older services take their title and line from the admin's
// "services" content (lib/service-pages.ts), the same copy their pages show.
const servicePages = new Map(getContent("services").data.map((p) => [`/services/${p.slug}`, p]));
const withPageCopy = (s: Service): Service => {
  const page = servicePages.get(s.href);
  return page === undefined ? s : { ...s, title: page.title, description: page.tagline };
};

const ordered = [...(featured === undefined ? [] : [featured]), ...practiceTiles, ...otherTiles.map(withPageCopy)];
const anchor = (href: string) => href.replace("/services/", "");

function ServiceRow({ service, index }: { service: Service; index: number }) {
  const groups = groupsOf(service.href);
  return (
    <Link
      href={service.href}
      className={`group grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-6 gap-y-2 py-7 sm:grid-cols-[4rem_minmax(0,1fr)_auto] lg:grid-cols-[4rem_minmax(0,5fr)_minmax(0,6fr)_auto] ${focusRing}`}
    >
      <span className={rowNo} aria-hidden="true">
        {stepNo(index)}
      </span>
      <h3 className={`${rowTitle} underline-offset-[6px] group-hover:underline`}>{service.title}</h3>
      <span className="col-start-2 row-start-2 lg:col-start-3 lg:row-start-1">
        <span className={`block text-base leading-7 sm:text-lg ${body}`}>{service.description}</span>
        {groups.length > 0 && (
          <span className="mt-1 block text-sm leading-6 text-black/55 dark:text-white/55">{groups.map((g) => g.title).join(" · ")}</span>
        )}
      </span>
      <ArrowUpRight className={`hidden self-center sm:col-start-3 sm:row-start-1 sm:block lg:col-start-4 ${arrow}`} aria-hidden="true" />
    </Link>
  );
}

export default function ServicesPage() {
  // "Tell us what you need": the visitor picks the service in the form.
  const serviceOptions = [
    { value: "general", label: "Not sure yet" },
    ...services.map((s) => ({ value: s.href.split("/").filter(Boolean).pop() ?? "general", label: s.title })),
  ];
  const quote = (
    <LeadButton kind="service_enquiry" services={serviceOptions} className="btn-primary">
      <MessageCircle className="h-4 w-4" /> WhatsApp us
    </LeadButton>
  );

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
            {quote}
            <a href={`mailto:${EMAIL}`} className="btn-secondary">
              <Mail className="h-4 w-4" /> Email us
            </a>
          </>
        }
      />

      <section className="container-default section-shell" aria-labelledby="all-services">
        <SectionHeader id="all-services" eyebrow={`${services.length} services`} title="Pick a service" />

        <ol className="mt-12">
          {ordered.map((s, i) => (
            <li key={s.href} id={anchor(s.href)} className={`scroll-mt-24 ${rule}`}>
              {s === featured ? (
                <FeaturedServiceTile
                  number={stepNo(i)}
                  title={s.title}
                  description={s.description}
                  href={s.href}
                  tracks={tracks.map((t) => t.title)}
                />
              ) : (
                <ServiceRow service={s} index={i} />
              )}
            </li>
          ))}
        </ol>
      </section>

      <ECommerceSection />

      <CtaPanel
        title="Tell us what you need."
        actions={
          <>
            {quote}
            <Link href="/contact" className="btn-secondary">
              Contact page <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />
    </div>
  );
}
