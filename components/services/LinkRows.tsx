import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { arrow, body, focusRing, rowNo, rule, stepNo } from "./ui";

export type LinkRow = { readonly href: string; readonly label: string; readonly detail: string };

/**
 * Internal links as numbered rows: number, label, its one line of detail and
 * an arrow. Used for "Where next" on the practice pages and the products
 * that sit on the cameras on the CCTV page.
 *
 * Plain markup, no hooks: renders in server and client components.
 */
export default function LinkRows({ links, className = "mt-10" }: { links: readonly LinkRow[]; className?: string }) {
  return (
    <ul className={className}>
      {links.map((l, i) => (
        <li key={l.href} className={rule}>
          <Link
            href={l.href}
            className={`group grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-6 gap-y-2 py-7 sm:grid-cols-[4rem_minmax(0,1fr)_auto] lg:grid-cols-[4rem_minmax(0,5fr)_minmax(0,6fr)_auto] ${focusRing}`}
          >
            <span className={rowNo} aria-hidden="true">
              {stepNo(i)}
            </span>
            <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] underline-offset-4 group-hover:underline dark:text-white">
              {l.label}
            </span>
            <span className={`col-start-2 row-start-2 text-base leading-7 lg:col-start-3 lg:row-start-1 ${body}`}>{l.detail}</span>
            <ArrowUpRight className={`hidden self-center sm:col-start-3 sm:row-start-1 sm:block lg:col-start-4 ${arrow}`} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
