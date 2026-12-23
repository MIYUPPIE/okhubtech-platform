"use client";

import { useMemo } from "react";

import type { Loaded } from "@/lib/content";
import { useLiveContent } from "@/lib/content/live";
import type { PortfolioItem } from "@/lib/portfolio";

import CaseStudy from "./CaseStudy";

/**
 * A static /portfolio/<slug> page that follows the admin panel. The HTML is
 * built from `fallback`; once on screen, a newer published edit of the same
 * project (or of the shared labels) replaces it. If the live list no longer
 * has this slug, the built copy stays, so an exported page never goes blank.
 */
export default function CaseStudyLive({
  initial,
  page,
  fallback,
  builtSlugs,
}: {
  initial: Loaded<"portfolio">;
  page: Loaded<"portfolio-page">;
  fallback: PortfolioItem;
  builtSlugs: readonly string[];
}) {
  const all = useLiveContent(initial);
  const copy = useLiveContent(page).caseStudy;
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const project = all.find((p) => p.slug === fallback.slug) ?? fallback;

  return <CaseStudy project={project} all={all} copy={copy} built={built} />;
}
