"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { slugFromHash } from "@/components/products/ProductViewer";
import PageHero from "@/components/site/PageHero";
import type { Loaded } from "@/lib/content";
import { useLiveContent } from "@/lib/content/live";

import CaseStudy from "./CaseStudy";

/** How long to wait for the live list before saying a slug is unknown. useLiveContent gives up at 8s. */
const GIVE_UP_MS = 9000;

const SITE_TITLE = "OKHub Technology";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/**
 * /portfolio/view#<slug>: a project added in the admin panel after the last
 * build. The static export has no page for it, so this one reads the slug
 * from the hash and renders it from the live list, with the same layout as a
 * built case study.
 */
export default function CaseStudyViewer({
  initial,
  page,
  builtSlugs,
}: {
  initial: Loaded<"portfolio">;
  page: Loaded<"portfolio-page">;
  builtSlugs: readonly string[];
}) {
  const all = useLiveContent(initial);
  const copy = useLiveContent(page);
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => null,
  );
  const slug = hash === null ? null : slugFromHash(hash);
  const project = slug ? all.find((p) => p.slug === slug) : undefined;

  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaited(true), GIVE_UP_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (project) document.title = `${project.title} | ${SITE_TITLE}`;
  }, [project]);

  if (project) return <CaseStudy project={project} all={all} copy={copy.caseStudy} built={built} />;

  const empty = slug === "";
  const searching = slug === null || (!empty && !waited);

  return (
    <PageHero
      eyebrow={copy.hero.eyebrow}
      title={searching ? "Loading project..." : "Project not found."}
      intro={
        searching ? (
          <p aria-live="polite">Fetching the latest portfolio.</p>
        ) : (
          <p>
            {empty ? "No project was named in this link." : `There is no project called "${slug}" in the portfolio.`} The
            full list is on the portfolio page.
          </p>
        )
      }
      actions={
        searching ? undefined : (
          <Link href="/portfolio" className="btn-primary">
            {copy.caseStudy.seeAll} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )
      }
    />
  );
}
