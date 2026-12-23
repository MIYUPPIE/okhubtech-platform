"use client";

/**
 * The home page hero, editable in the admin (Content > Home page hero).
 *
 * The build bakes in the "home-hero" document (from the API when it passed
 * the gates, else lib/home.ts). Once the page is on screen, useLiveContent
 * swaps in a newer published version, so an admin edit shows without a
 * rebuild. The video and clips are passed in from the server page unchanged.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";

import PageHero from "@/components/site/PageHero";
import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";

export default function HomeHeroLive({
  initial,
  whatsappHref,
  aside,
  children,
}: {
  initial: Loaded<"home-hero">;
  whatsappHref: string;
  aside: ReactNode;
  children: ReactNode;
}) {
  const hero = useLiveContent(initial);
  return (
    <PageHero
      eyebrow={hero.eyebrow}
      title={hero.headline}
      intro={hero.summary}
      actions={
        <>
          <Link href={hero.primary.href} className="btn-primary">
            {hero.primary.label} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href={hero.secondary.href} className="btn-secondary">
            {hero.secondary.label}
          </Link>
          <a href={whatsappHref} target="_blank" rel="noreferrer" className="btn-secondary">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </>
      }
      aside={aside}
    >
      {children}
    </PageHero>
  );
}
