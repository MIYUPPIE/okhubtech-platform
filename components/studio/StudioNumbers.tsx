import type { StudioContent } from "@/lib/studio";
import type { StudioCounts } from "@/lib/programme-facts";

/**
 * The numbers strip on /studio. Every figure is counted by the page from the
 * content it was built with (lib/programme-facts.ts): the admin picks what each
 * one counts and writes its label, never the number. It replaced an "impact"
 * strip of 84 solutions, 136 institutions, 420 communities and 5,200 jobs
 * that nothing on file backed.
 *
 * Server rendered, no fetch and no reveal: the numbers are in the HTML.
 */
export default function StudioNumbers({ copy, counts }: { copy: StudioContent["numbers"]; counts: StudioCounts }) {
  return (
    <section className="container-default section-shell" id="impact" aria-labelledby="impact-title">
      <p id="impact-title" className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
        {copy.eyebrow}
      </p>
      <div className="mt-6">
        <dl className="grid grid-cols-2 border-y border-[#d6d6d1] lg:grid-cols-4 dark:border-white/10">
          {copy.items.map((item, i) => (
            <div
              key={item.count}
              className={`flex flex-col-reverse py-8 pr-6 ${i % 2 === 1 ? "border-l border-[#d6d6d1] pl-6 dark:border-white/10" : ""} ${
                i >= 2 ? "border-t border-[#d6d6d1] lg:border-t-0 dark:border-white/10" : ""
              } ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}
            >
              <dt className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{item.label}</dt>
              <dd className="font-display text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#0e0e0e] dark:text-white">
                {counts[item.count]}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-2xl text-base text-black/65 dark:text-white/65">{copy.note}</p>
      </div>
    </section>
  );
}
