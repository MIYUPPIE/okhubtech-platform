import type { Metadata } from "next";
import Link from "next/link";
import { Layers3 } from "lucide-react";

import LegacyServicePage from "@/components/services/LegacyServicePage";
import { pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "3D design, printing and rapid prototyping for health, agriculture and mobility products, from concept to production.";

export const metadata: Metadata = pageMetadata({
  path: "/services/3d-technologies",
  title: "3D Technologies",
  description: DESCRIPTION,
  ogSlug: "services",
  ogAlt: "3D Technologies at OKHub",
});

/** Copy as the page has always carried it; layout in components/services/LegacyServicePage.tsx. */
export default function ThreeDTechnologiesPage() {
  return (
    <LegacyServicePage
      service={{
        title: "3D Technologies",
        path: "/services/3d-technologies",
        description: DESCRIPTION,
        tagline: "Design, prototyping, and manufacturing.",
        intro:
          "Our 3D Technologies service offers advanced design, prototyping, and manufacturing solutions for a wide range of industries. We utilize state-of-the-art 3D modeling, printing, and simulation tools to bring ideas to life with precision and speed.",
        icon: Layers3,
        offers: [
          "3D design studios and additive printing labs",
          "Rapid prototyping for health, agri, and mobility",
          "Custom product development and iteration",
          "Simulation and testing for optimal performance",
          "Integration with digital twin and IoT platforms",
          "Consulting for manufacturing and deployment",
        ],
        notes: [
          {
            title: "Why Choose Us?",
            body: "Our team combines creative vision with technical expertise to deliver 3D solutions that accelerate innovation and reduce time-to-market. We support clients from concept to production, ensuring quality and efficiency at every stage.",
          },
          {
            title: "Get Started",
            body: (
              <>
                Ready to innovate with 3D technologies?{" "}
                <Link href="/contact" className="font-medium text-[#0e0e0e] underline underline-offset-4 hover:opacity-70 dark:text-white">
                  Contact our 3D team
                </Link>{" "}
                to discuss your project and discover tailored solutions.
              </>
            ),
          },
        ],
      }}
    />
  );
}
