import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/firefighting-robot",
  title: "Firefighting Robot",
  description:
    "A vision-based robotic safety system using thermal imaging and AI tracking to locate and suppress fires autonomously.",
  ogSlug: "portfolio",
  ogAlt: "Firefighting Robot: an OKHub project",
});

const features = [
  "Thermal bounding box generation using custom vision models",
  "Heavy-duty tracks and flame-resistant chassis",
  "Targeted high-pressure water/foam deployment",
  "Real-time telemetry and video uplink for human operators"
] as const;

export default function FirefightingRobotPortfolioPage() {
  return (
    <CaseStudy
      slug="firefighting-robot"
      title="Firefighting Robot"
      summary="A ruggedized, vision-based robotic safety system specialized in hazard mitigation. Using advanced thermal imaging and AI tracking, the robot navigates infernos, extinguishes flames, and locates victims autonomously."
      image={{ src: "/media/portfolio/firefighting-robot.webp", alt: "Firefighting Robot" }}
      features={features}
      impact="Enhances the capabilities of first responders by taking on the most extreme hazards, ensuring that fires are suppressed efficiently without placing human life at critical risk."
    />
  );
}
