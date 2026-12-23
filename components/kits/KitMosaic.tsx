"use client";

import Image from "next/image";
import { ArrowDownRight, Package } from "lucide-react";

import { naira } from "@/lib/kits";

import { kitPhoto } from "./kit-photo";
import { useKits } from "./LiveKits";

/**
 * The hero's right half: the first four kits in catalogue order as plain
 * photographs on white, one wide and three below, each a jump link to its
 * card with the name and live price underneath. Live prices, because it reads
 * the same provider as the cards.
 */
export default function KitMosaic() {
  const kits = useKits().slice(0, 4);
  if (kits.length === 0) return null;

  return (
    <ul className="grid grid-cols-3 gap-x-4 gap-y-6">
      {kits.map((kit, i) => {
        const photo = kitPhoto(kit.slug);
        return (
          <li key={kit.slug} className={i === 0 ? "col-span-3" : ""}>
            <a
              href={`#${kit.slug}`}
              className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white"
            >
              <div
                className={`relative overflow-hidden rounded-lg border border-[#d6d6d1] bg-white transition-colors group-hover:border-[#0e0e0e] dark:border-white/10 dark:group-hover:border-white/50 ${i === 0 ? "aspect-[16/9]" : "aspect-square"}`}
              >
                {photo === undefined ? (
                  <div className="grid h-full place-items-center text-black/30" aria-hidden="true">
                    <Package className="h-10 w-10" />
                  </div>
                ) : (
                  <Image
                    src={i === 0 ? photo.src : (photo.thumb ?? photo.src)}
                    alt={`Contents of the ${kit.name} kit laid out on white`}
                    fill
                    sizes={i === 0 ? "(max-width: 1024px) 100vw, 40vw" : "(max-width: 1024px) 33vw, 14vw"}
                    priority={i === 0}
                    className="object-contain p-2"
                  />
                )}
              </div>
              <span
                className={`mt-3 flex gap-x-3 gap-y-0.5 text-sm text-[#0e0e0e] dark:text-white ${i === 0 ? "items-baseline justify-between" : "flex-col"}`}
              >
                <span className={`font-medium ${i === 0 ? "min-w-0" : ""}`}>{kit.name}</span>
                <span className="inline-flex shrink-0 items-center gap-1 tabular-nums text-black/60 dark:text-white/60">
                  {naira(kit.price)}
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
