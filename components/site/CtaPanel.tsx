import type { ReactNode } from "react";

/**
 * The closing call to action on a page: a near-black block with one
 * statement and one or two buttons. It stays dark in both themes, so
 * `.cta-ink` in globals.css turns the secondary button light inside it.
 */
export default function CtaPanel({ title, body, actions }: { title: ReactNode; body?: ReactNode; actions: ReactNode }) {
  return (
    <section className="container-default section-shell">
      <div className="cta-ink flex flex-col gap-10 rounded-xl bg-[#0e0e0e] px-8 py-14 sm:px-14 sm:py-16 lg:flex-row lg:items-end lg:justify-between dark:border dark:border-white/10 dark:bg-[#141414]">
        <div className="max-w-2xl">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-white">
            {title}
          </h2>
          {body !== undefined && <p className="mt-4 text-lg text-white/70">{body}</p>}
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">{actions}</div>
      </div>
    </section>
  );
}
