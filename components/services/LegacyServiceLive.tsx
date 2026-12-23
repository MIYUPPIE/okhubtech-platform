"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ActivitySquare, Layers3, Network, Plane, ShieldCheck, Zap } from "lucide-react";

import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import { noteParts, type ServiceIcon, type ServicePage } from "@/lib/service-pages";

import LegacyServicePage, { type LegacyService } from "./LegacyServicePage";

const ICONS: Record<ServiceIcon, LucideIcon> = {
  layers: Layers3,
  shield: ShieldCheck,
  activity: ActivitySquare,
  plane: Plane,
  network: Network,
  zap: Zap,
};

const NOTE_LINK = "font-medium text-[#0e0e0e] underline underline-offset-4 hover:opacity-70 dark:text-white";

/** A note's body with its [label](/path) links as real links. */
function NoteBody({ body }: { body: string }) {
  const parts = noteParts(body);
  if (parts.length === 1 && parts[0]?.href === undefined) return body;
  return (
    <>
      {parts.map((part, i) =>
        part.href === undefined ? (
          part.text
        ) : (
          <Link key={i} href={part.href} className={NOTE_LINK}>
            {part.text}
          </Link>
        ),
      )}
    </>
  );
}

/** The copy LegacyServicePage lays out, from one "services" item. */
export function toLegacyService(page: ServicePage): LegacyService {
  return {
    title: page.title,
    path: `/services/${page.slug}`,
    description: page.description,
    tagline: page.tagline,
    ...(page.intro !== undefined ? { intro: page.intro } : {}),
    icon: ICONS[page.icon] ?? Layers3,
    offers: page.offers,
    ...(page.notes !== undefined ? { notes: page.notes.map((n) => ({ title: n.title, body: <NoteBody body={n.body} /> })) } : {}),
  };
}

/**
 * One of the six older service pages, from the copy baked in at build time,
 * then from the admin's latest published copy once useLiveContent has it. If
 * the live collection lost this page, the built copy stays on screen.
 */
export default function LegacyServiceLive({
  slug,
  initial,
  fallback,
}: {
  slug: string;
  initial: Loaded<"services">;
  fallback: ServicePage;
}) {
  const live = useLiveContent(initial);
  const page = live.find((p) => p.slug === slug) ?? fallback;
  return <LegacyServicePage service={toLegacyService(page)} />;
}
