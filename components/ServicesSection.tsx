import { Fragment } from "react";
import Link from "next/link";
import {
  ActivitySquare,
  ArrowRight,
  Brain,
  Bot,
  Globe,
  Layers3,
  LineChart,
  Network,
  Plane,
  ShieldCheck,
  Video,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";

import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";
import type { StudioContent, StudioService } from "@/lib/studio";

/** Service icons by the name the "studio" document stores. */
const ICONS: Readonly<Record<StudioService["icon"], LucideIcon>> = {
  globe: Globe,
  chart: LineChart,
  brain: Brain,
  layers: Layers3,
  bot: Bot,
  plane: Plane,
  video: Video,
  zap: Zap,
  shield: ShieldCheck,
  network: Network,
  activity: ActivitySquare,
};

const RULE = "border-[#d6d6d1] dark:border-white/10";
const ROW = `grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 gap-y-4 border-t py-8 sm:grid-cols-[4rem_1fr_auto] ${RULE}`;
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The services band on /studio. Static, no animation: an intro on the
 * 12-column grid, one wide photograph, then the research themes and the
 * service catalogue as numbered rows.
 */
const ServicesSection = ({ copy }: { copy: StudioContent["services"] }) => (
  <section className="section-shell" aria-labelledby="studio-services">
    <div className="container-default space-y-24">
      <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="flex flex-wrap gap-x-3 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
            {copy.kicker.map((part, i) => (
              <Fragment key={part}>
                {i > 0 && <span aria-hidden>/</span>}
                <span>{part}</span>
              </Fragment>
            ))}
          </p>
          <h2
            id="studio-services"
            className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
          >
            {copy.title}
          </h2>
          <p className="mt-6 text-lg text-black/70 dark:text-white/70">
            {copy.lead}
          </p>
          <p className="mt-4 text-base text-black/65 dark:text-white/65">
            {copy.body}
          </p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {copy.topics.map((topic) => (
              <li key={topic} className={`rounded-full border px-3 py-1 text-sm text-black/70 dark:text-white/70 ${RULE}`}>
                {topic}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 lg:self-end">
          <SpotlightCard className="p-8">
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
              {copy.card.title}
            </h3>
            <p className="mt-4 text-base text-black/70 dark:text-white/70">
              {copy.card.body}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {copy.card.buttons.map((label, i) => (
                <button key={label} type="button" className={i === 0 ? "btn-primary" : "btn-secondary"}>
                  {label}
                </button>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>

      <figure>
        <div className="relative h-[250px] w-full overflow-hidden rounded-xl bg-black/90 sm:h-[350px] lg:h-[450px]">
          <Image
            src="/media/photos/img-20230629-151725.webp"
            alt="Student-built rover chassis running under green indicator LEDs"
            fill
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover object-center"
          />
        </div>
        <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-4">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.photoKicker}</span>
          <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
            {copy.photoTitle}
          </span>
        </figcaption>
      </figure>

      <ol className={`border-b ${RULE}`}>
        {copy.research.map((innovation, idx) => (
          <li key={innovation.title} className={ROW}>
            <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{num(idx)}</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.researchEyebrow}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                {innovation.title}
              </h3>
            </div>
            <p className="col-start-2 max-w-sm text-base text-black/65 sm:col-start-3 dark:text-white/65">{innovation.detail}</p>
          </li>
        ))}
      </ol>

      <div>
        <SectionHeader
          id="studio-services-catalogue"
          eyebrow={copy.catalogueEyebrow}
          title={copy.catalogueTitle}
          intro={copy.catalogueIntro}
          action={
            <Link href={copy.catalogueButton.href} className="btn-secondary">
              {copy.catalogueButton.label}
            </Link>
          }
        />
        <ol className={`mt-12 border-b ${RULE}`}>
          {copy.catalogue.map((service, idx) => {
            const Icon = ICONS[service.icon] ?? Globe;
            return (
            <li key={service.title} className={ROW}>
              <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{num(idx)}</span>
              <div>
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0 text-black/60 dark:text-white/60" aria-hidden />
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                    {service.title}
                  </h3>
                </div>
                <p className="mt-2 text-lg text-black/65 dark:text-white/65">{service.tagline}</p>
                <ul className="mt-4 space-y-2 text-base text-black/70 dark:text-white/70">
                  {service.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3">
                      <span className="mt-[0.7em] h-px w-3 shrink-0 bg-black/40 dark:bg-white/40" aria-hidden />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={service.href}
                className="col-start-2 inline-flex items-center gap-1.5 self-start text-base font-medium text-[#0e0e0e] underline-offset-4 hover:underline sm:col-start-3 dark:text-white"
              >
                {copy.serviceLinkLabel} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </li>
            );
          })}
        </ol>
      </div>
    </div>
  </section>
);

export default ServicesSection;
