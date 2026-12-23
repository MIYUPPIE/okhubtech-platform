import type { Metadata } from "next";
import { Zap } from "lucide-react";

import LegacyServicePage from "@/components/services/LegacyServicePage";
import { pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Sustainable infrastructure: solar, wind and hybrid system architecture, with consulting for grid independence.";

export const metadata: Metadata = pageMetadata({
  path: "/services/renewable-energy",
  title: "Renewable Energy",
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "Renewable Energy at OKHub",
});

/** Copy as the page has always carried it; layout in components/services/LegacyServicePage.tsx. */
export default function RenewableEnergyPage() {
  return (
    <LegacyServicePage
      service={{
        title: "Renewable Energy",
        path: "/services/renewable-energy",
        description: DESCRIPTION,
        tagline: "Sustainable infrastructure.",
        icon: Zap,
        offers: [
          "Solar, wind, and hybrid system architecture",
          "Consulting + integration for grid independence",
        ],
      }}
    />
  );
}
