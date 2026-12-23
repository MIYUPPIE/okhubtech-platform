import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CaseStudyLive from "@/components/portfolio/CaseStudyLive";
import { getContent } from "@/lib/content";
import { PORTFOLIO } from "@/lib/portfolio";
import { pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

/**
 * The published copy wins; lib/portfolio.ts covers a slug the admin has since
 * removed. lib/site.ts PUBLIC_ROUTES (and so the sitemap and verify-seo) list
 * every lib slug, so each of those must still export a page, never a 404.
 */
const bySlug = (slug: string) =>
  getContent("portfolio").data.find((p) => p.slug === slug) ?? PORTFOLIO.find((p) => p.slug === slug);

/** Union of published and lib slugs: every one gets a page. app/sitemap.ts lists the same set. */
const builtSlugs = () => [...new Set([...getContent("portfolio").data.map((p) => p.slug), ...PORTFOLIO.map((p) => p.slug)])];

export function generateStaticParams() {
  return builtSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = bySlug((await params).slug);
  if (!project) return {};
  return pageMetadata({
    path: `/portfolio/${project.slug}`,
    title: project.title,
    description: project.seo.description,
    ogSlug: project.seo.ogSlug,
    ogAlt: project.seo.ogAlt,
  });
}

export default async function CaseStudyPage({ params }: Params) {
  const project = bySlug((await params).slug);
  if (!project) notFound();

  return (
    <CaseStudyLive
      initial={getContent("portfolio")}
      page={getContent("portfolio-page")}
      fallback={project}
      builtSlugs={builtSlugs()}
    />
  );
}
