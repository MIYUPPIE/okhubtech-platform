"use client";

import Image from "next/image";
import { ArrowDownRight, Package } from "lucide-react";

import { naira } from "@/lib/kits";

import { kitPhoto } from "./kit-photo";
import { useKits } from "./LiveKits";

/**
 * The hero's right half: the first four kits in catalogue order as a bento of
 * photographs on white, each a jump link to its card. Live prices, because it
 * reads the same provider as the cards.
 */
export default function KitMosaic() {
  const kits = useKits().slice(0, 4);
  if (kits.length === 0) return null;

  return (
    <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
      <ul className="grid grid-cols-2 gap-2 rounded-[calc(1.6rem-1.5px)] bg-white p-2 dark:bg-[#0b0b0b]">
        {kits.map((kit, i) => {
          const photo = kitPhoto(kit.slug);
          return (
            <li key={kit.slug} className={i === 0 ? "col-span-2" : ""}>
              <a
                href={`#${kit.slug}`}
                className="group relative block overflow-hidden rounded-[1.1rem] bg-white ring-1 ring-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-white"
              >
                <div className={`relative ${i === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                  {photo === undefined ? (
                    <div className="grid h-full place-items-center text-black/30" aria-hidden="true">
                      <Package className="h-10 w-10" />
                    </div>
                  ) : (
                    <Image
                      src={i === 0 ? photo.src : (photo.thumb ?? photo.src)}
                      alt={`Contents of the ${kit.name} kit laid out on white`}
                      fill
                      sizes={i === 0 ? "(max-width: 1024px) 100vw, 40vw" : "(max-width: 1024px) 50vw, 20vw"}
                      priority={i === 0}
                      className="object-contain p-2 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-full bg-black/80 px-3 py-1.5 text-[11px] font-semibold text-[#fafafa] backdrop-blur">
                  <span className="truncate">{kit.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-1">
                    {naira(kit.price)}
                    <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
