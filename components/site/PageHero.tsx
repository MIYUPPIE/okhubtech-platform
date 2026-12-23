import type { ReactNode } from "react";

/**
 * The top of every inner page: the home hero's spotlight and grid, an
 * eyebrow, one h1, an intro and the page's calls to action. Pass `aside` for
 * a picture, video or panel on the right.
 *
 * Static and theme-safe: a light ground by day, near-black at night.
 */
export default function PageHero({
  eyebrow,
  title,
  intro,
  actions,
  aside,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="container-default pb-8 pt-10 sm:pt-14">
      <div className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-[#f4f1e8] px-6 py-10 sm:px-10 sm:py-14 lg:px-14 dark:border-white/10 dark:bg-[#090909]">
        <div className="spotlight-glow" aria-hidden="true" />
        <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className={`relative grid items-center gap-10 ${aside ? "lg:grid-cols-[1.1fr_0.9fr]" : ""}`}>
          <div className={aside ? "" : "max-w-3xl"}>
            <p className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-black/70 dark:border-white/10 dark:bg-white/5 dark:text-white/70">
              <span className="h-2 w-2 rounded-full bg-gold-primary" aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.2rem,4.4vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-black dark:text-white">
              {title}
            </h1>
            {intro !== undefined && (
              <div className="mt-6 max-w-2xl text-base leading-7 text-black/70 sm:text-lg dark:text-white/70">{intro}</div>
            )}
            {actions !== undefined && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
            {children}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}
