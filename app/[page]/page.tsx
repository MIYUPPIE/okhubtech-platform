import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";

import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import AboutPhoto from "@/components/about/AboutPhoto";
import ChannelGrid from "@/components/contact/ChannelGrid";
import QuickContactPanel from "@/components/contact/QuickContactPanel";
import CtaPanel from "@/components/site/CtaPanel";
import PageHero from "@/components/site/PageHero";
import SectionHeader from "@/components/site/SectionHeader";
import { pageMetadata } from "@/lib/seo";
import { BANK, EMAIL, FACEBOOK, INSTAGRAM, LOCATION, LOCATION_SHORT, MAILTO, PHONE_DISPLAY, TEL, whatsappLink } from "@/lib/contact";
import { PRODUCTS } from "@/lib/products";
import { BOOTCAMP_PROJECTS } from "@/lib/bootcamp";
import { ROBOTICS_GUIDE, fileSize } from "@/lib/media";

/**
 * Every sector represented in the real catalogue, in the order products were
 * added. Used so /about's claim about what OKHub builds cannot narrow back to
 * "AI and robotics" the way the page it replaced did - it is the actual list,
 * not five sectors picked to sound good.
 */
const ABOUT_SECTORS = [...new Set(PRODUCTS.map((p) => p.sector))].map((s) => s.toLowerCase());
const ABOUT_SECTORS_LIST =
  ABOUT_SECTORS.length > 1
    ? `${ABOUT_SECTORS.slice(0, -1).join(", ")}, and ${ABOUT_SECTORS[ABOUT_SECTORS.length - 1]}`
    : ABOUT_SECTORS[0];

type Highlight = {
  label: string;
  value: string;
  caption: string;
  /** Makes the value actionable on /contact's hero panel. */
  href?: string;
  external?: boolean;
};

type Section = {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
};

type Resource = {
  label: string;
  href: string;
  external?: boolean;
};

type ContactBlock = {
  title: string;
  detail: string;
  meta: string;
  /** Makes the block actionable. mailto:, tel: and https: are all fine. */
  href?: string;
  external?: boolean;
};

type PageContent = {
  badge: string;
  title: string;
  description: string;
  highlights: Highlight[];
  sections: Section[];
  resources?: Resource[];
  contactBlocks?: ContactBlock[];
  cta?: { label: string; href: string };
  /** A second, quieter action beside the main one in the hero. */
  secondaryCta?: { label: string; href: string; external?: boolean };
};

const pageContent: Record<string, PageContent> = {
  about: {
    badge: "About OKHub",
    title: "Whatever the problem is, we build for it.",
    description:
      "OKHub Technology trains people and builds systems, out of the same building in Ibadan. Robotics and AI are part of that work. They are not the whole of it.",
    highlights: [
      {
        label: "Products shipped",
        value: String(PRODUCTS.length),
        caption: `Across ${ABOUT_SECTORS.length} sectors, from a voting kiosk to a business platform to a nursing exam prep tool. See them at /products.`,
      },
      {
        label: "Bootcamp builds",
        value: String(BOOTCAMP_PROJECTS.length),
        caption: "Robots and systems the current 4IR Bootcamp cohort is building right now.",
      },
      {
        label: "Where we are",
        value: LOCATION_SHORT,
        caption: LOCATION,
      },
    ],
    sections: [
      {
        eyebrow: "What we do",
        title: "Two things, in the same building",
        description:
          "We train people in software and hardware, and we build systems for people who need them. Neither is the marketing arm of the other: the same engineers do both.",
        bullets: [
          "Cohort training that ships a real, working build before it certifies.",
          `Client and product work across ${ABOUT_SECTORS_LIST}.`,
          "Trainees work on real client problems, not simulated ones.",
        ],
      },
      {
        eyebrow: "How we build",
        title: "For the constraints that are actually there",
        description:
          "Most of the places this software runs do not have the reliable power, bandwidth or budget that a lot of tooling assumes. We design for the network and hardware people actually have, not the ones we wish they had.",
        bullets: [
          "Offline-first where a connection cannot be guaranteed: data syncs when it returns.",
          "Edge inference over cloud dependency, where the hardware allows it.",
          "WhatsApp and SMS as first-class interfaces, because that is where the users already are.",
        ],
      },
    ],
    resources: [
      {
        label: `A Beginner's Guide to Autonomous Robots (PDF, ${fileSize(ROBOTICS_GUIDE.bytes)})`,
        href: ROBOTICS_GUIDE.src,
        external: true,
      },
      { label: "See the current bootcamp cohort", href: "/bootcamp" },
      { label: "See the hardware and research work", href: "/portfolio" },
    ],
    cta: { label: "See the products", href: "/products" },
    secondaryCta: { label: "Talk to us", href: "/contact" },
  },
  contact: {
    badge: "Contact",
    title: "Tell us what you want to build, or learn.",
    description:
      "One inbox, one number, one team. Whether it is a cohort place, a system you need built, or a programme you want to back, it all comes to the same place and a person reads it.",
    highlights: [
      { label: "Call or WhatsApp", value: PHONE_DISPLAY, caption: "Same number for both.", href: TEL },
      { label: "Email", value: EMAIL, caption: "Reaches the whole team, not a queue.", href: MAILTO },
      { label: "Find us", value: "Ibadan", caption: LOCATION },
    ],
    sections: [
      {
        eyebrow: "What we take on",
        title: "Three kinds of conversation",
        description:
          "The form below routes on which of these you pick. Say which one you are in the first line and we can skip a round of questions.",
        bullets: [
          "Training: cohort places, team upskilling, school and campus programmes.",
          "Build: AI, robotics, web, data and networking work, from prototype to deployed system.",
          "Support: funding or sponsoring scholarships, labs and community builds.",
        ],
      },
      {
        eyebrow: "Before you write",
        title: "What helps us reply properly",
        description:
          "A short brief beats a long one. These four lines are usually enough for us to come back with something concrete rather than a request for more detail.",
        bullets: [
          "What you are trying to build or learn, in plain terms.",
          "When you need it by, and whether a budget is already set.",
          "Who else is involved: team, school, vendor, funder.",
          "Anything already built or bought that we should work around.",
        ],
      },
    ],
    contactBlocks: [
      { title: "Email", detail: EMAIL, meta: "Training, projects, partnerships. All of it.", href: MAILTO },
      { title: "Call", detail: PHONE_DISPLAY, meta: "Speak to someone directly.", href: TEL },
      {
        title: "WhatsApp",
        detail: PHONE_DISPLAY,
        meta: "Fastest route for a quick question.",
        href: whatsappLink("Hi OKHub, I would like to talk about "),
        external: true,
      },
      { title: "Visit", detail: "Ibadan", meta: LOCATION },
      {
        title: "Instagram",
        detail: "@okhubtech",
        meta: "Build videos and cohort work as it happens.",
        href: INSTAGRAM,
        external: true,
      },
      {
        title: "Facebook",
        detail: "@okhubtech",
        meta: "Announcements, intakes and events.",
        href: FACEBOOK,
        external: true,
      },
      {
        title: "Bank transfer",
        detail: `${BANK.accountNumber} · ${BANK.name}`,
        meta: `Account name: ${BANK.accountName}. For course fees and invoices. Send the receipt to ${EMAIL}.`,
      },
    ],
    resources: [
      { label: "See what we do", href: "/services" },
      { label: "Recent work", href: "/portfolio" },
    ],
    cta: { label: `Email ${EMAIL}`, href: MAILTO },
    secondaryCta: { label: "WhatsApp", href: whatsappLink("Hi OKHub, I would like to talk about "), external: true },
  },
};

type PageKey = keyof typeof pageContent;

type PageParams = {
  params: Promise<{
    page: string;
  }>;
};

export const dynamicParams = false;

// This template serves /about and /contact only. "services" and "portfolio"
// are in TOP_LEVEL_PAGES but have their own static routes
// (app/services/page.tsx, app/portfolio/page.tsx), which win the same path.
// Their old entries in pageContent never rendered and carried figures with no
// source ($420M mobilised, 2.1M people, 26 deployments), so they are gone.
export function generateStaticParams() {
  return (Object.keys(pageContent) as PageKey[]).map((page) => ({ page }));
}

/**
 * Search titles and descriptions for the routes this template serves. The
 * on-page headline (config.title) is written for a reader already on the
 * page; a search result needs the words people type, and has to fit: under
 * 70 characters of title with the site suffix, 70 to 160 of description.
 * scripts/verify-seo.mjs enforces both lengths on the exported HTML.
 */
const PAGE_SEO: Partial<Record<PageKey, { title: string; description: string }>> = {
  about: {
    title: "About Us",
    description:
      "OKHub Technology is a training and engineering company in Mokola, Ibadan, building AI, robotics, security and software systems for Nigeria.",
  },
  contact: {
    title: "Contact",
    description:
      "Call, WhatsApp or email OKHub Technology in Mokola, Ibadan, for training places, CCTV and access control quotes, kits, or a system you need built.",
  },
};

const PAGE_OG_SLUGS: Partial<Record<PageKey, string>> = {
  about: "about",
  contact: "contact",
};

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const resolvedParams = await params;
  const key = resolvedParams.page as PageKey;
  const config = pageContent[key];
  if (!config) {
    return {};
  }

  const seo = PAGE_SEO[key];
  return pageMetadata({
    path: `/${key}`,
    title: seo?.title ?? config.title,
    description: seo?.description ?? config.description,
    ogSlug: PAGE_OG_SLUGS[key],
    ogAlt: config.title,
  });
}

/** A heading id from a section title: "How we build" -> "how-we-build". */
const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Section order.
 *  /about:   hero (photo), figures, what we do and how we build, the story
 *            (AboutSection), further reading, call to action.
 *  /contact: hero (the three main channels), what to send, the form, every
 *            direct channel, further reading.
 *
 * Industrial clarity (docs/design/industrial-clarity.md): no boxes. Figures
 * are large plain numbers on hairlines, the two sections sit side by side as
 * hairline lists, and further reading is a list of rows. Theme-safe
 * throughout: every surface is the paper ground, light by day and near-black
 * at night.
 */
const MarketingPage = async ({ params }: PageParams) => {
  const resolvedParams = await params;
  const key = resolvedParams.page as PageKey;
  const config = pageContent[key];

  if (!config) {
    notFound();
  }

  const isAbout = key === "about";
  const isContact = key === "contact";

  const external = (href: string): boolean => /^(https?:|mailto:|tel:)/.test(href);

  const actions = (
    <>
      {config.cta &&
        (external(config.cta.href) ? (
          <a href={config.cta.href} className="btn-primary">
            {config.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <Link href={config.cta.href} className="btn-primary">
            {config.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ))}
      {config.secondaryCta &&
        (config.secondaryCta.external ? (
          <a href={config.secondaryCta.href} target="_blank" rel="noreferrer" className="btn-secondary">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> {config.secondaryCta.label}
          </a>
        ) : (
          <Link href={config.secondaryCta.href} className="btn-secondary">
            {config.secondaryCta.label}
          </Link>
        ))}
    </>
  );

  return (
    <div className="pb-8">
      <PageHero
        eyebrow={config.badge}
        title={config.title}
        intro={<p>{config.description}</p>}
        actions={actions}
        aside={isAbout ? <AboutPhoto /> : isContact ? <QuickContactPanel items={config.highlights} /> : undefined}
      />

      {!isContact && (
        <section className="container-default pt-16" aria-label="At a glance">
          <dl className="grid gap-x-6 md:grid-cols-3">
            {config.highlights.map((highlight) => (
              <div key={highlight.label} className="border-t border-[#d6d6d1] py-8 dark:border-white/10">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  {highlight.label}
                </dt>
                <dd className="mt-4 font-display text-[clamp(3rem,6vw,4.5rem)] font-semibold leading-none tracking-[-0.04em] text-[#0e0e0e] dark:text-white">
                  {highlight.value}
                </dd>
                <dd className="mt-4 max-w-sm text-base text-black/65 dark:text-white/65">{highlight.caption}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className={`container-default ${isContact ? "pt-20" : "section-shell"}`}>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          {config.sections.map((section) => {
            const id = slugify(section.title);
            return (
              <article key={section.title} aria-labelledby={id}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                  {section.eyebrow}
                </p>
                <h2
                  id={id}
                  className="mt-3 font-display text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
                >
                  {section.title}
                </h2>
                <p className="mt-4 text-lg text-black/70 dark:text-white/70">{section.description}</p>
                <ul className="mt-8 border-b border-[#d6d6d1] dark:border-white/10">
                  {section.bullets.map((bullet, i) => (
                    <li
                      key={bullet}
                      className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 border-t border-[#d6d6d1] py-5 text-base text-[#0e0e0e] dark:border-white/10 dark:text-white"
                    >
                      <span className="text-sm text-black/50 dark:text-white/50" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {isContact && <ContactSection />}

      {config.contactBlocks && <ChannelGrid channels={config.contactBlocks} />}

      {/* Moved off the homepage. The story belongs on the page people open
          when they want the story. */}
      {isAbout && <AboutSection />}

      {config.resources && (
        <section className="container-default pb-16" aria-labelledby="further">
          <SectionHeader id="further" eyebrow="Resources" title="Keep reading" />
          <ul className="mt-10 border-b border-[#d6d6d1] dark:border-white/10">
            {config.resources.map((resource) => {
              const inner = (
                <>
                  <span className="font-display text-xl font-semibold tracking-[-0.01em] text-[#0e0e0e] group-hover:underline group-hover:underline-offset-4 sm:text-2xl dark:text-white">
                    {resource.label}
                  </span>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-black/50 transition-colors group-hover:text-[#0e0e0e] dark:text-white/50 dark:group-hover:text-white"
                    aria-hidden="true"
                  />
                </>
              );
              const linkClass =
                "group flex items-center justify-between gap-6 rounded-lg py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white";
              return (
                <li key={resource.label} className="border-t border-[#d6d6d1] dark:border-white/10">
                  {resource.external ? (
                    <a href={resource.href} target="_blank" rel="noreferrer" className={linkClass}>
                      {inner}
                    </a>
                  ) : (
                    <Link href={resource.href} className={linkClass}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {isAbout && config.cta && (
        <CtaPanel
          title="Have a problem that needs building?"
          actions={
            <>
              <Link href={config.cta.href} className="btn-primary">
                {config.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/contact" className="btn-secondary">
                Contact us
              </Link>
            </>
          }
        />
      )}
    </div>
  );
};

export default MarketingPage;
