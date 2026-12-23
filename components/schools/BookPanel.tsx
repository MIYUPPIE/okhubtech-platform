import { BOOK, CHAPTERS } from "@/lib/schools";

import { body, eyebrow } from "./styles";

/**
 * The textbook as a bento: a cover drawn in CSS (no image of the book is on
 * file), its numbers as tiles, and the full chapter list.
 */
export default function BookPanel() {
  const stats = [
    { value: BOOK.pages, label: "pages" },
    { value: BOOK.chapters, label: "chapters" },
    { value: BOOK.projects, label: "hands-on projects" },
  ];

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-[#f4f1e8] p-6 sm:p-10 dark:border-white/10 dark:bg-[#090909]">
      <div className="spotlight-glow" aria-hidden="true" />
      <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />

      <div className="relative grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <div className="moving-border mx-auto aspect-[3/4] w-full max-w-[15rem] rounded-2xl p-[1.5px] shadow-xl lg:mx-0">
            <div className="flex h-full overflow-hidden rounded-[calc(1rem-1.5px)] bg-white dark:bg-[#0b0b0b]">
              <span className="w-3 shrink-0 bg-gold-primary" aria-hidden="true" />
              <div className="flex flex-1 flex-col justify-between p-5">
                <p className={eyebrow}>{BOOK.author}</p>
                <div>
                  <p className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-black dark:text-white">
                    {BOOK.title}
                  </p>
                  <p className="mt-2 text-xs text-black/60 dark:text-white/60">{BOOK.subtitle}</p>
                </div>
              </div>
            </div>
          </div>

          <ul className="mt-6 grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <li
                key={s.label}
                className="rounded-2xl border border-black/10 bg-white p-4 text-center dark:border-white/10 dark:bg-white/5"
              >
                <span className="block font-display text-3xl font-semibold tracking-[-0.04em] text-gold-ink">{s.value}</span>
                <span className="mt-1 block text-xs text-black/60 dark:text-white/60">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className={eyebrow}>The textbook</p>
          <h2 id="the-book-title" className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white">
            {BOOK.title}
          </h2>
          <p className="mt-1 text-black/60 dark:text-white/60">
            {BOOK.subtitle}. By {BOOK.author}, founder of OKHub Technology.
          </p>
          <p className={`mt-4 ${body}`}>
            Written for people with no degree and no programming background, and tested on real beginners with simple
            kits. Teachers work through it in training; students then meet the same projects in the same order. Every
            chapter ends with a review and an answer key, so each stage has an assessment ready.
          </p>

          <ol className="mt-6 grid gap-x-6 gap-y-1.5 rounded-2xl border border-black/10 bg-white p-5 text-sm sm:grid-cols-2 dark:border-white/10 dark:bg-white/5">
            {CHAPTERS.map(([n, title]) => (
              <li key={n} className="flex gap-2 text-black/70 dark:text-white/70">
                <span className="w-6 shrink-0 font-mono text-black/40 dark:text-white/40">{n}</span>
                {title}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
