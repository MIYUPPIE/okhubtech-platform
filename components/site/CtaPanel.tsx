import type { ReactNode } from "react";

/** The closing call to action on a page: one question, one or two buttons. */
export default function CtaPanel({ title, body, actions }: { title: ReactNode; body?: ReactNode; actions: ReactNode }) {
  return (
    <section className="container-default section-shell">
      <div className="moving-border rounded-[2rem] p-[1.5px]">
        <div className="relative overflow-hidden rounded-[calc(2rem-1.5px)] bg-gradient-to-br from-white via-gray-50 to-white px-6 py-12 text-center dark:from-black dark:via-black dark:to-[#050505] sm:px-10">
          <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-semibold text-black sm:text-4xl dark:text-white">{title}</h2>
            {body !== undefined && <p className="mt-4 text-black/65 dark:text-white/65">{body}</p>}
            <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
