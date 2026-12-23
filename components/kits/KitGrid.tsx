"use client";

import type { PointerEvent } from "react";
import Image from "next/image";
import { MessageCircle, Package } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { whatsappLink } from "@/lib/contact";
import { naira, type Kit } from "@/lib/kits";

import { kitPhoto } from "./kit-photo";
import { useKits } from "./LiveKits";

const orderMessage = (kit: Kit) =>
  `Hello OKHub, I would like to order the ${kit.name} kit (${naira(kit.price)}).`;

const eyebrow = "text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50";

/** The photographs are shot on white; the frame stays white in both themes so they sit on their own ground. */
function KitPhoto({ kit, priority, sizes }: { kit: Kit; priority: boolean; sizes: string }) {
  const photo = kitPhoto(kit.slug);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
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
          className="object-contain p-2 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
        />
      )}
      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-black/85 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#fafafa]">
          {kit.badge}
        </span>
        {kit.isNew && (
          <span className="rounded-full bg-gold-primary px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-black">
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
      <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-black dark:text-white">{kit.name}</h3>
      <p className="mt-2 text-black/70 dark:text-white/70">{kit.tagline}</p>

      <div className="mt-5 rounded-2xl border border-black/10 bg-black/[0.02] p-4 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-display text-3xl font-bold text-black dark:text-white">{naira(kit.price)}</span>
          <s className="text-black/45 dark:text-white/45">{naira(kit.listPrice)}</s>
          <span className="rounded-full border border-black/10 px-2.5 py-0.5 text-xs font-semibold text-gold-ink dark:border-white/15">
            Save {naira(saving)}
          </span>
        </div>
        {kit.variants.length > 0 && (
          <ul className="mt-2 space-y-0.5 text-sm text-black/65 dark:text-white/65">
            {kit.variants.map((v) => (
              <li key={v.label}>
                {v.label}: <span className="font-medium text-black dark:text-white">{naira(v.price)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className={`mt-6 ${eyebrow}`}>In the box</p>
      <ul className="mt-2 space-y-1.5">
        {kit.contents.map((line) => (
          <li key={line} className="flex gap-2 text-sm text-black/75 dark:text-white/75">
            <span aria-hidden="true" className="text-gold-ink">
              &bull;
            </span>
            {line}
          </li>
        ))}
      </ul>

      <p className={`mt-5 ${eyebrow}`}>Build</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {kit.builds.map((b) => (
          <li
            key={b}
            className="rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs text-black/70 dark:border-white/15 dark:bg-white/5 dark:text-white/70"
          >
            {b}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        <p className="border-t border-black/10 pt-4 text-xs text-black/55 dark:border-white/10 dark:text-white/55">
          Schools: {kit.level}. Robotics for Everyone, chapter{kit.chapters.length > 1 ? "s" : ""}{" "}
          {kit.chapters.join(", ")}.
        </p>
        <a
          href={whatsappLink(orderMessage(kit))}
          target="_blank"
          rel="noreferrer"
          className="btn-primary mt-4 w-full justify-center"
        >
          <MessageCircle className="h-4 w-4" /> Order on WhatsApp
        </a>
      </div>
    </div>
  );
}

/**
 * The first kit in catalogue order (the curated order) gets the wide slot and
 * the moving gold edge on large screens; the rest share an even grid.
 */
function FeaturedKitCard({ kit }: { kit: Kit }) {
  const track = (event: PointerEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
  };
  return (
    <li id={kit.slug} className="scroll-mt-28 xl:col-span-2">
      <div className="moving-border h-full rounded-3xl p-[1.5px] shadow-sm">
        <div
          onPointerMove={track}
          className="spotlight-card group grid h-full gap-6 rounded-[calc(1.5rem-1.5px)] bg-white p-6 dark:bg-[#0b0b0b] xl:grid-cols-[1.05fr_1fr]"
        >
          <KitPhoto kit={kit} priority sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 40vw" />
          <KitDetails kit={kit} />
        </div>
      </div>
    </li>
  );
}

function KitCard({ kit, priority }: { kit: Kit; priority: boolean }) {
  return (
    <li id={kit.slug} className="scroll-mt-28">
      <SpotlightCard className="group flex h-full flex-col gap-6">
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
