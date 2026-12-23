import { Globe, ShieldCheck, Sparkles, Users } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";

/**
 * The story half of /about: what OKHub is for, and the four things that make
 * it different. The photo that used to open this section now sits in the
 * page hero (components/about/AboutPhoto.tsx).
 *
 * Static markup: no entrance animation, so nothing moves for a reader who has
 * asked for reduced motion, and nothing is hidden before hydration.
 */

const signals = [
  {
    icon: Globe,
    title: "Built in Nigeria",
    copy: "Every product in the catalogue solves a Nigerian problem, for Nigerian conditions.",
  },
  {
    icon: ShieldCheck,
    title: "Built for local rules",
    copy: "Software and hardware built to the regulations that actually apply, not retrofitted to them.",
  },
  {
    icon: Sparkles,
    title: "Teach it, build it, ship it",
    copy: "The same engineers who train a cohort ship the client work.",
  },
  {
    icon: Users,
    title: "Community-first pedagogy",
    copy: "Students, schools and industry, in the same room.",
  },
];

const statements = [
  { heading: "Mission", detail: "Give people the tools and the confidence to build." },
  { heading: "Vision", detail: "Communities that build their own technology." },
  {
    heading: "Why OKHub exists",
    detail: "Imported solutions do not survive local conditions. We build for the conditions we have.",
  },
];

const AboutSection = () => (
  <section className="container-default section-shell" id="about" aria-labelledby="about-story">
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="moving-border rounded-3xl p-[1.5px]">
        <div className="relative h-full overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-white p-8 sm:p-10 dark:bg-[#0b0b0b]">
          <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative">
            <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">About OKHub</p>
            <h2
              id="about-story"
              className="mt-2 font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-black sm:text-4xl dark:text-white"
            >
              We teach the skills, then build with them.
            </h2>
            <p className="mt-6 text-black/70 dark:text-white/70">
              OKHub Technology trains people and builds systems, out of the same building in Ibadan. The work spans
              commerce, health, agriculture, civic tech and more. Robotics is one part of it, not the whole of it.
              Trainees work on real problems, not exercises invented for a classroom.
            </p>
            <dl className="mt-8 grid gap-3 sm:grid-cols-3">
              {statements.map((statement) => (
                <div
                  key={statement.heading}
                  className="rounded-2xl border border-black/10 bg-white/80 p-4 dark:border-white/10 dark:bg-white/5"
                >
                  <dt className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">{statement.heading}</dt>
                  <dd className="mt-2 text-sm text-black/80 dark:text-white/80">{statement.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {signals.map((signal) => (
          <li key={signal.title}>
            <SpotlightCard className="flex h-full items-start gap-4 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-black/10 bg-gold-primary/15 text-gold-ink dark:border-white/10">
                <signal.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display font-semibold text-black dark:text-white">{signal.title}</h3>
                <p className="mt-1 text-sm text-black/65 dark:text-white/65">{signal.copy}</p>
              </div>
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default AboutSection;
