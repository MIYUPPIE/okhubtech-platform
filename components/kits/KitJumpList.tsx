"use client";

import { naira } from "@/lib/kits";

import { useKits } from "./LiveKits";

/** Every kit by name and live price, each a link to its card. Scrolls sideways on a phone. */
export default function KitJumpList() {
  const kits = useKits();
  return (
    <nav aria-label="Kits on this page" className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {kits.map((kit) => (
          <li key={kit.slug}>
            <a
              href={`#${kit.slug}`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#d6d6d1] px-4 py-2 text-sm text-[#0e0e0e] transition hover:border-[#0e0e0e] dark:border-white/10 dark:text-white dark:hover:border-white/50"
            >
              {kit.name}
              <span className="tabular-nums text-black/55 dark:text-white/55">{naira(kit.price)}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
