import { ArrowUpRight } from "lucide-react";

export type QuickContact = {
  label: string;
  value: string;
  caption: string;
  href?: string;
  external?: boolean;
};

/**
 * The /contact hero's right half: the three ways people reach OKHub most, in
 * the moving-border frame the home hero uses. Values come from lib/contact.ts
 * through the page.
 */
export default function QuickContactPanel({ items }: { items: readonly QuickContact[] }) {
  return (
    <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
      <ul className="divide-y divide-black/10 rounded-[calc(1.6rem-1.5px)] bg-white px-6 dark:divide-white/10 dark:bg-[#0b0b0b]">
        {items.map((item) => {
          const inner = (
            <>
              <span className="flex items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">{item.label}</span>
                {item.href !== undefined && (
                  <ArrowUpRight className="h-4 w-4 text-black/40 group-hover:text-black dark:text-white/40 dark:group-hover:text-white" aria-hidden="true" />
                )}
              </span>
              <span className="mt-1 block break-words font-display text-2xl font-semibold text-black dark:text-white">{item.value}</span>
              <span className="mt-1 block text-sm text-black/60 dark:text-white/60">{item.caption}</span>
            </>
          );
          return (
            <li key={item.label} className="py-5">
              {item.href !== undefined ? (
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold-primary)]"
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
    </div>
  );
}
