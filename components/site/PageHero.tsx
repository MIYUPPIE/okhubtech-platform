import type { ReactNode } from "react";

/**
 * The top of every inner page, in the Industrial clarity direction: no box,
 * no glow. An optional eyebrow, one large h1 on a 12-column grid, an intro and the
 * page's calls to action, closed by a hairline rule. Pass `aside` for a
 * picture, video or panel on the right.
 */
export default function PageHero({
  eyebrow,
  title,
  intro,
  actions,
  aside,
  children,
}: {
  eyebrow?: string | undefined;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="container-default pt-14 sm:pt-20">
      <div className="grid gap-x-6 gap-y-12 border-b border-[#d6d6d1] pb-16 sm:pb-20 lg:grid-cols-12 dark:border-white/10">
        <div className={aside ? "lg:col-span-7" : "lg:col-span-10"}>
          {eyebrow !== undefined && (
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{eyebrow}</p>
          )}
          <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#0e0e0e] dark:text-white">
            {title}
          </h1>
          {intro !== undefined && (
            <div className="mt-7 max-w-2xl text-lg text-black/70 dark:text-white/70">{intro}</div>
          )}
          {actions !== undefined && <div className="mt-9 flex flex-wrap gap-3">{actions}</div>}
          {children}
        </div>
        {aside !== undefined && <div className="lg:col-span-5 lg:self-end">{aside}</div>}
      </div>
    </section>
  );
}
