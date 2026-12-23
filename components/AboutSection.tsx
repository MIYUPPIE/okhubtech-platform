/**
 * The story half of /about: what OKHub is for, and the four things that make
 * it different. The photo that used to open this section now sits in the
 * page hero (components/about/AboutPhoto.tsx).
 *
 * Industrial clarity layout (docs/design/industrial-clarity.md): the heading
 * in 4 columns beside the story in 8, the mission statements as a plain
 * definition list on hairlines, and the four differences as numbered rows.
 *
 * Static markup: no entrance animation, so nothing moves for a reader who has
 * asked for reduced motion, and nothing is hidden before hydration.
 *
 * The copy is the "story" part of the "pages" content (lib/pages.ts, or the
 * admin's copy), passed in by the page.
 */

import { PAGES, type AboutPage } from "@/lib/pages";


type Story = AboutPage["story"];

const EYEBROW = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";

const AboutSection = ({ story = PAGES.about.story }: { story?: Story }) => (
  <section className="container-default pb-24" id="about" aria-labelledby="about-story">
    <div className="grid gap-x-6 gap-y-10 border-t border-[#d6d6d1] pt-16 lg:grid-cols-12 dark:border-white/10">
      <div className="lg:col-span-4">
        <p className={EYEBROW}>{story.eyebrow}</p>
        <h2
          id="about-story"
          className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
        >
          {story.title}
        </h2>
      </div>

      <div className="lg:col-span-8">
        <p className="max-w-3xl text-lg text-black/70 dark:text-white/70">{story.body}</p>

        <dl className="mt-10 border-b border-[#d6d6d1] dark:border-white/10">
          {story.statements.map((statement) => (
            <div
              key={statement.heading}
              className="grid gap-2 border-t border-[#d6d6d1] py-6 sm:grid-cols-[12rem_1fr] sm:gap-6 dark:border-white/10"
            >
              <dt className={EYEBROW}>{statement.heading}</dt>
              <dd className="text-lg text-[#0e0e0e] dark:text-white">{statement.detail}</dd>
            </div>
          ))}
        </dl>

        <ol className="mt-14 border-b border-[#d6d6d1] dark:border-white/10">
          {story.signals.map((signal, i) => (
            <li
              key={signal.title}
              className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 border-t border-[#d6d6d1] py-7 sm:grid-cols-[4rem_1fr] dark:border-white/10"
            >
              <span className="text-sm text-black/50 dark:text-white/50" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                  {signal.title}
                </h3>
                <p className="mt-2 text-base text-black/65 dark:text-white/65">{signal.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

export default AboutSection;
