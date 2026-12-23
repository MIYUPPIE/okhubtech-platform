import type { Metadata } from "next";

import LegacyServiceLive from "@/components/services/LegacyServiceLive";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { servicePageBySlug } from "@/lib/service-pages";

// The admin's copy from the build snapshot when it has this page, else the
// copy in lib/service-pages.ts. The page body refreshes it again after load.
const services = getContent("services");
const fallback = servicePageBySlug("3d-technologies");
const service = services.data.find((s) => s.slug === fallback.slug) ?? fallback;

export const metadata: Metadata = pageMetadata({
  path: `/services/${service.slug}`,
  title: service.title,
  description: service.description,
  ogSlug: "services",
  ogAlt: `${service.title} at OKHub`,
});

/** Copy in lib/service-pages.ts and the admin ("services"); layout in components/services/LegacyServicePage.tsx. */
export default function ThreeDTechnologiesPage() {
  return <LegacyServiceLive slug={service.slug} initial={services} fallback={service} />;
}
