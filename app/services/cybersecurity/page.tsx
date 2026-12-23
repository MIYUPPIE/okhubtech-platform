import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

import LegacyServicePage from "@/components/services/LegacyServicePage";
import { pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Threat modelling, SOC design and zero-trust architecture, plus resilience testing for national-scale platforms.";

export const metadata: Metadata = pageMetadata({
  path: "/services/cybersecurity",
  title: "Cybersecurity",
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "Cybersecurity at OKHub",
});

/** Copy as the page has always carried it; layout in components/services/LegacyServicePage.tsx. */
export default function CybersecurityPage() {
  return (
    <LegacyServicePage
      service={{
        title: "Cybersecurity",
        path: "/services/cybersecurity",
        description: DESCRIPTION,
        tagline: "Secure-by-design posture.",
        icon: ShieldCheck,
        offers: [
          "Threat modeling, SOC design, and zero-trust",
          "Resilience testing for national platforms",
        ],
      }}
    />
  );
}
