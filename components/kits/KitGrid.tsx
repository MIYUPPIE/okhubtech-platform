"use client";

import Image from "next/image";
import { MessageCircle, Package } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { whatsappLink } from "@/lib/contact";
import { naira, type Kit } from "@/lib/kits";

import { kitPhoto } from "./kit-photo";
import { useKits } from "./LiveKits";

const orderMessage = (kit: Kit) =>
  `Hello OKHub, I would like to order the ${kit.name} kit (${naira(kit.price)}).`;

const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";

/** The photographs are shot on white; the frame stays white in both themes so they sit on their own ground. */
function KitPhoto({ kit, priority, sizes }: { kit: Kit; priority: boolean; sizes: string }) {
  const photo = kitPhoto(kit.slug);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#d6d6d1] bg-white dark:border-white/10">
      {photo === undefined ? (
        <div className="grid h-full place-items-center text-black/30" aria-hidden="true">
          <Package className="h-12 w-12" />
        </div>
      ) : (
        <Image
          src={photo.src}
          alt={`Contents of the ${kit.name} kit laid out on white`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-contain p-3"
        />
      )}
      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-[#0e0e0e] px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#fafafa]">
          {kit.badge}
        </span>
        {kit.isNew && (
          <span className="rounded-full bg-gold-primary px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-black">
            New
          </span>
        )}
      </div>
    </div>
  );
}

function KitDetails({ kit }: { kit: Kit }) {
  const saving = kit.listPrice - kit.price;
  return (
    <div className="flex flex-1 flex-col">
      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">{kit.name}</h3>
      <p className="mt-2 text-base text-black/70 dark:text-white/70">{kit.tagline}</p>

      <div className="mt-6 border-t border-[#d6d6d1] pt-5 dark:border-white/10">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <span className="font-display text-4xl font-semibold tracking-[-0.03em] text-[#0e0e0e] tabular-nums dark:text-white">
            {naira(kit.price)}
          </span>
          <s className="text-base text-black/50 dark:text-white/50">{naira(kit.listPrice)}</s>
          <span className="rounded-full border border-[#d6d6d1] px-3 py-0.5 text-sm font-medium text-black/75 dark:border-white/10 dark:text-white/75">
            Save {naira(saving)}
          </span>
        </div>
        {kit.variants.length > 0 && (
          <ul className="mt-3 space-y-1 text-base text-black/65 dark:text-white/65">
            {kit.variants.map((v) => (
              <li key={v.label}>
                {v.label}: <span className="font-medium text-[#0e0e0e] dark:text-white">{naira(v.price)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className={`mt-7 ${eyebrow}`}>In the box</p>
      <ul className="mt-3 space-y-2">
        {kit.contents.map((line) => (
          <li key={line} className="flex gap-2.5 text-base text-black/75 dark:text-white/75">
            <span aria-hidden="true" className="text-black/35 dark:text-white/35">
              &bull;
            </span>
            {line}
          </li>
        ))}
      </ul>

      <p className={`mt-7 ${eyebrow}`}>Build</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {kit.builds.map((b) => (
          <li
            key={b}
            className="rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/70 dark:border-white/10 dark:text-white/70"
          >
            {b}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-7">
        <p className="border-t border-[#d6d6d1] pt-5 text-sm text-black/60 dark:border-white/10 dark:text-white/60">
          Schools: {kit.level}. Robotics for Everyone, chapter{kit.chapters.length > 1 ? "s" : ""}{" "}
          {kit.chapters.join(", ")}.
        </p>
        <a
          href={whatsappLink(orderMessage(kit))}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary mt-5 w-full justify-center"
        >
          <MessageCircle className="h-4 w-4" /> Order on WhatsApp
        </a>
      </div>
    </div>
  );
}

/**
 * The first kit in catalogue order (the curated order) gets the wide slot on
 * large screens, photo beside details; the rest share an even grid.
 */
function FeaturedKitCard({ kit }: { kit: Kit }) {
  return (
    <li id={kit.slug} className="scroll-mt-28 xl:col-span-2">
      <SpotlightCard className="grid h-full gap-8 xl:grid-cols-[1.05fr_1fr]">
        <KitPhoto kit={kit} priority sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 40vw" />
        <KitDetails kit={kit} />
      </SpotlightCard>
    </li>
  );
}

function KitCard({ kit, priority }: { kit: Kit; priority: boolean }) {
  return (
    <li id={kit.slug} className="scroll-mt-28">
      <SpotlightCard className="flex h-full flex-col gap-7">
        <KitPhoto kit={kit} priority={priority} sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" />
        <KitDetails kit={kit} />
      </SpotlightCard>
    </li>
  );
}

/** Every kit, live from the admin when it is reachable, in catalogue order. */
export default function KitGrid() {
  const kits = useKits();
  const [first, ...rest] = kits;
  return (
    <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {first !== undefined && <FeaturedKitCard kit={first} />}
      {rest.map((kit, i) => (
        <KitCard key={kit.slug} kit={kit} priority={i < 1} />
      ))}
    </ul>
  );
}
