import type { Metadata } from "next";
import { ActivitySquare } from "lucide-react";

import LegacyServicePage from "@/components/services/LegacyServicePage";
import { pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Data-backed storytelling: SEO, social and content strategy with analytics-driven campaign optimisation.";

export const metadata: Metadata = pageMetadata({
  path: "/services/digital-marketing",
  title: "Digital Marketing",
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "Digital Marketing at OKHub",
});

/** Copy as the page has always carried it; layout in components/services/LegacyServicePage.tsx. */
export default function DigitalMarketingPage() {
  return (
    <LegacyServicePage
      service={{
        title: "Digital Marketing",
        path: "/services/digital-marketing",
        description: DESCRIPTION,
        tagline: "Data-backed storytelling.",
        icon: ActivitySquare,
        offers: [
          "SEO, social, and content strategies",
          "Analytics-driven campaign optimization",
        ],
      }}
    />
  );
}
