import { BOOK, CHAPTERS } from "@/lib/schools";

import { body, eyebrow } from "./styles";

/**
 * The textbook: a plain cover drawn in CSS (no image of the book is on file)
 * and its numbers on the left, the description and full chapter list on the
 * right, on the 12-column grid.
 */
export default function BookPanel() {
  const stats = [
    { value: BOOK.pages, label: "pages" },
    { value: BOOK.chapters, label: "chapters" },
    { value: BOOK.projects, label: "hands-on projects" },
  ];

  return (
    <div className="grid gap-x-6 gap-y-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="mx-auto flex aspect-[3/4] w-full max-w-[16rem] overflow-hidden rounded-xl border border-[#d6d6d1] bg-white lg:mx-0 dark:border-white/10 dark:bg-[#141414]">
          <span className="w-3 shrink-0 bg-[#0e0e0e] dark:bg-white" aria-hidden="true" />
          <div className="flex flex-1 flex-col justify-between p-6">
            <p className={eyebrow}>{BOOK.author}</p>
            <div>
              <p className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
                {BOOK.title}
              </p>
              <p className="mt-2 text-sm text-black/60 dark:text-white/60">{BOOK.subtitle}</p>
            </div>
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-3 gap-4">
          {stats.map((s) => (
            <li key={s.label} className="border-t border-[#d6d6d1] pt-4 dark:border-white/10">
              <span className="block font-display text-4xl font-semibold tracking-[-0.04em] text-[#0e0e0e] tabular-nums dark:text-white">
                {s.value}
              </span>
              <span className="mt-1 block text-sm text-black/60 dark:text-white/60">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-8">
        <p className={eyebrow}>The textbook</p>
        <h2
          id="the-book-title"
          className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
        >
          {BOOK.title}
        </h2>
        <p className="mt-3 text-lg text-black/60 dark:text-white/60">
          {BOOK.subtitle}. By {BOOK.author}, founder of OKHub Technology.
        </p>
        <p className={`mt-5 max-w-3xl text-lg ${body}`}>
          Written for people with no degree and no programming background, and tested on real beginners with simple
          kits. Teachers work through it in training; students then meet the same projects in the same order. Every
          chapter ends with a review and an answer key, so each stage has an assessment ready.
        </p>

        <ol className="mt-10 grid gap-x-6 border-b border-[#d6d6d1] sm:grid-cols-2 dark:border-white/10">
          {CHAPTERS.map(([n, title]) => (
            <li
              key={n}
              className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-t border-[#d6d6d1] py-3 text-base text-black/75 dark:border-white/10 dark:text-white/75"
            >
              <span className="text-sm tabular-nums text-black/45 dark:text-white/45">{n}</span>
              {title}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
