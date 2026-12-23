/**
 * The six service pages that predate lib/practices.ts: 3D technologies,
 * cybersecurity, digital marketing, drone technology, networking and
 * renewable energy. components/services/LegacyServicePage.tsx lays them out.
 *
 * One content collection, "services", keyed by slug: the PHP API stores it
 * and the admin edits it under Site content > Service pages. Each item is a
 * route (app/services/{slug}/page.tsx), so the admin cannot add or delete
 * one. SERVICE_PAGES below is the seed the API imports and the copy the
 * build falls back to; it is the copy each page always carried.
 *
 * The services index (/services) shows each one's title and tagline.
 *
 * Rules, enforced by scripts/verify-pages.mjs on this file, on what the API
 * sends at build time, and (copied into the contract) on every admin save:
 * no "500+" figures or unsourced impact claims, no typed phone number or
 * email address, no em dash, and every [label](/path) link in a note opens a
 * page the site has.
 *
 * Import-free so Node can load it directly in the gate.
 */

/** Picks the icon beside "What it covers". */
export type ServiceIcon = "layers" | "shield" | "activity" | "plane" | "network" | "zap";

export type ServiceNote = {
  /** @minLength 2 */
  readonly title: string;
  /**
   * Prose. A link to a page on this site is written [label](/path), e.g.
   * "[Contact our 3D team](/contact)".
   * @minLength 10
   */
  readonly body: string;
};

export type ServicePage = {
  /**
   * The page's address under /services/. Fixed: each is its own route.
   * @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$
   */
  readonly slug: string;
  /** Page heading, search title and name in the services list. @minLength 2 @maxLength 45 */
  readonly title: string;
  /**
   * Search result snippet and structured-data description. Takes effect on
   * the next build.
   * @minLength 70
   * @maxLength 160
   */
  readonly description: string;
  /** One line under the heading; also the line in the services list. @minLength 5 */
  readonly tagline: string;
  /** Longer paragraph under the tagline. Leave it out for none. @minLength 20 */
  readonly intro?: string;
  readonly icon: ServiceIcon;
  /** What the service covers, one numbered row each. @minItems 1 */
  readonly offers: readonly string[];
  /** Extra prose sections ("Why choose us?"). Leave out for none. */
  readonly notes?: readonly ServiceNote[];
};

export const SERVICE_PAGES: readonly ServicePage[] = [
  {
    slug: "3d-technologies",
    title: "3D Technologies",
    description:
      "3D design, printing and rapid prototyping for health, agriculture and mobility products, from concept to production.",
    tagline: "Design, prototyping, and manufacturing.",
    intro:
      "Our 3D Technologies service offers advanced design, prototyping, and manufacturing solutions for a wide range of industries. We utilize state-of-the-art 3D modeling, printing, and simulation tools to bring ideas to life with precision and speed.",
    icon: "layers",
    offers: [
      "3D design studios and additive printing labs",
      "Rapid prototyping for health, agri, and mobility",
      "Custom product development and iteration",
      "Simulation and testing for optimal performance",
      "Integration with digital twin and IoT platforms",
      "Consulting for manufacturing and deployment",
    ],
    notes: [
      {
        title: "Why Choose Us?",
        body: "Our team combines creative vision with technical expertise to deliver 3D solutions that accelerate innovation and reduce time-to-market. We support clients from concept to production, ensuring quality and efficiency at every stage.",
      },
      {
        title: "Get Started",
        body: "Ready to innovate with 3D technologies? [Contact our 3D team](/contact) to discuss your project and discover tailored solutions.",
      },
    ],
  },
  {
    slug: "cybersecurity",
    title: "Cybersecurity",
    description:
      "Threat modelling, SOC design and zero-trust architecture, plus resilience testing for national-scale platforms.",
    tagline: "Secure-by-design posture.",
    icon: "shield",
    offers: ["Threat modeling, SOC design, and zero-trust", "Resilience testing for national platforms"],
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    description:
      "Data-backed storytelling: SEO, social and content strategy with analytics-driven campaign optimisation.",
    tagline: "Data-backed storytelling.",
    icon: "activity",
    offers: ["SEO, social, and content strategies", "Analytics-driven campaign optimization"],
  },
  {
    slug: "drone-technology",
    title: "Drone Technology",
    description:
      "Aerial intelligence and training: surveys, inspections and precision agriculture, plus certified pilot training.",
    tagline: "Aerial intelligence + training.",
    icon: "plane",
    offers: ["Surveys, inspections, precision agriculture", "Certified training for professional pilots"],
  },
  {
    slug: "networking",
    title: "Networking",
    description:
      "Reliable connectivity: custom networks for campuses and data centres, and secure comms for mission-critical work.",
    tagline: "Reliable connectivity.",
    icon: "network",
    offers: ["Custom networks for campuses + data centers", "Secure comms enabling mission-critical work"],
  },
  {
    slug: "renewable-energy",
    title: "Renewable Energy",
    description:
      "Sustainable infrastructure: solar, wind and hybrid system architecture, with consulting for grid independence.",
    tagline: "Sustainable infrastructure.",
    icon: "zap",
    offers: ["Solar, wind, and hybrid system architecture", "Consulting + integration for grid independence"],
  },
];

/** The seed copy of one page; throws on a slug that is not one of the six routes. */
export function servicePageBySlug(slug: string): ServicePage {
  const page = SERVICE_PAGES.find((p) => p.slug === slug);
  if (page === undefined) throw new Error(`no service page "${slug}" in lib/service-pages.ts`);
  return page;
}

/** One piece of a note: plain text, or a [label](/path) link. */
export type NotePart = { readonly text: string; readonly href?: string };

const INLINE_LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** Split a note's body into text and links, in order. */
export function noteParts(body: string): NotePart[] {
  const parts: NotePart[] = [];
  let at = 0;
  for (const m of body.matchAll(INLINE_LINK)) {
    const index = m.index ?? 0;
    if (index > at) parts.push({ text: body.slice(at, index) });
    parts.push({ text: m[1] ?? "", href: m[2] ?? "/" });
    at = index + m[0].length;
  }
  if (at < body.length) parts.push({ text: body.slice(at) });
  return parts;
}
