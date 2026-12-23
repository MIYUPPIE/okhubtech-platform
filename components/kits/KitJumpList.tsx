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
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-black/10 bg-white px-4 py-2 text-sm text-black transition hover:border-black/30 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-white/30"
            >
              {kit.name}
              <span className="text-xs font-semibold text-gold-ink">{naira(kit.price)}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
