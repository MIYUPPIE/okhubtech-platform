import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/smart-campus",
  title: "Smart Campus Automation",
  description:
    "End-to-end automation and a digital twin for a university campus, covering security, energy and operations.",
  ogSlug: "portfolio",
  ogAlt: "Smart Campus Automation: an OKHub project",
});

const features = [
  "Digital twin for real-time campus simulation",
  "Automated security and access control",
  "Energy management and optimization",
  "Centralized dashboard for campus administrators"
] as const;

export default function SmartCampusPortfolioPage() {
  return (
    <CaseStudy
      slug="smart-campus"
      title="Smart Campus Automation"
      summary="This project provides end-to-end automation and digital twin technology for a university campus, improving security, energy efficiency, and operational management."
      image={{ src: "/media/portfolio/smart-campus.webp", alt: "Smart Campus" }}
      features={features}
      impact="The solution has reduced operational costs and improved safety, setting a new standard for smart campus management in Africa."
    />
  );
}
