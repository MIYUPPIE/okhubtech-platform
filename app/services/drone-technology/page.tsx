import type { Metadata } from "next";
import { Plane } from "lucide-react";

import LegacyServicePage from "@/components/services/LegacyServicePage";
import { pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Aerial intelligence and training: surveys, inspections and precision agriculture, plus certified pilot training.";

export const metadata: Metadata = pageMetadata({
  path: "/services/drone-technology",
  title: "Drone Technology",
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "Drone Technology at OKHub",
});

/** Copy as the page has always carried it; layout in components/services/LegacyServicePage.tsx. */
export default function DroneTechnologyPage() {
  return (
    <LegacyServicePage
      service={{
        title: "Drone Technology",
        path: "/services/drone-technology",
        description: DESCRIPTION,
        tagline: "Aerial intelligence + training.",
        icon: Plane,
        offers: [
          "Surveys, inspections, precision agriculture",
          "Certified training for professional pilots",
        ],
      }}
    />
  );
}
