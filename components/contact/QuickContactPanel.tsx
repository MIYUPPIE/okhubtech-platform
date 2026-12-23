import { ArrowUpRight } from "lucide-react";

export type QuickContact = {
  label: string;
  value: string;
  caption: string;
  href?: string;
  external?: boolean;
};

/**
 * The /contact hero's right half: the three ways people reach OKHub most, as
 * plain rows on hairlines (no frame, no box). Values come from lib/contact.ts
 * through the page.
 */
export default function QuickContactPanel({ items }: { items: readonly QuickContact[] }) {
  return (
    <ul className="border-b border-[#d6d6d1] dark:border-white/10">
      {items.map((item) => {
        const inner = (
          <>
            <span className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
                {item.label}
              </span>
              {item.href !== undefined && (
                <ArrowUpRight
                  className="h-5 w-5 text-black/50 transition-colors group-hover:text-[#0e0e0e] dark:text-white/50 dark:group-hover:text-white"
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="mt-2 block break-words font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] group-hover:underline group-hover:underline-offset-4 sm:text-3xl dark:text-white">
              {item.value}
            </span>
            <span className="mt-1 block text-base text-black/65 dark:text-white/65">{item.caption}</span>
          </>
        );
        return (
          <li key={item.label} className="border-t border-[#d6d6d1] py-6 dark:border-white/10">
            {item.href !== undefined ? (
              <a
                href={item.href}
                {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white"
              >
                {inner}
              </a>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}
