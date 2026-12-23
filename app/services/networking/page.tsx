import type { Metadata } from "next";
import { Network } from "lucide-react";

import LegacyServicePage from "@/components/services/LegacyServicePage";
import { pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Reliable connectivity: custom networks for campuses and data centres, and secure comms for mission-critical work.";

export const metadata: Metadata = pageMetadata({
  path: "/services/networking",
  title: "Networking",
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "Networking at OKHub",
});

/** Copy as the page has always carried it; layout in components/services/LegacyServicePage.tsx. */
export default function NetworkingPage() {
  return (
    <LegacyServicePage
      service={{
        title: "Networking",
        path: "/services/networking",
        description: DESCRIPTION,
        tagline: "Reliable connectivity.",
        icon: Network,
        offers: [
          "Custom networks for campuses + data centers",
          "Secure comms enabling mission-critical work",
        ],
      }}
    />
  );
}
