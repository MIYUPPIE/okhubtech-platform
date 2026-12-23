"use client";

/**
 * The kit catalogue for /kits, kept in step with the admin panel.
 *
 * The page is built with the catalogue baked in (getContent("kits") at build
 * time). This provider asks the PHP API for the published version once the
 * page is on screen, through useLiveContent, and every kit-aware piece of the
 * page reads from it: the hero summary, the mosaic, the jump list and the
 * cards. One fetch, one source, so a price changed in the admin cannot show
 * one figure in the hero and another on the card.
 *
 * Server-rendered children pass straight through, so the rest of the page
 * stays static markup.
 */

import { createContext, useContext, type ReactNode } from "react";

import type { Loaded } from "@/lib/content/types";
import { useLiveContent } from "@/lib/content/live";
import { naira, type Kit } from "@/lib/kits";

const KitsContext = createContext<readonly Kit[] | null>(null);

export function KitsProvider({ initial, children }: { initial: Loaded<"kits">; children: ReactNode }) {
  const kits = useLiveContent(initial);
  return <KitsContext.Provider value={kits}>{children}</KitsContext.Provider>;
}

/** The live catalogue. Only valid under <KitsProvider>. */
export function useKits(): readonly Kit[] {
  const kits = useContext(KitsContext);
  if (kits === null) throw new Error("useKits() needs a <KitsProvider> above it");
  return kits;
}

/** "8 kits, from ₦38,000", from whatever catalogue is live. */
export function KitsSummary() {
  const kits = useKits();
  const from = Math.min(...kits.map((k) => k.price));
  return (
    <>
      {kits.length} kits, from {naira(from)}
    </>
  );
}
