import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/ai-agriculture",
  title: "AI-Powered Agriculture Platform",
  description:
    "An AI and IoT platform for African farmers: real-time soil and weather sensing, yield prediction and automated recommendations.",
  ogSlug: "portfolio",
  ogAlt: "AI-Powered Agriculture Platform: an OKHub project",
});

const features = [
  "Real-time monitoring of soil and weather conditions",
  "AI-driven crop management and yield prediction",
  "Mobile-friendly dashboards for farmers",
  "Integration with local supply chains"
] as const;

export default function AIAgriculturePortfolioPage() {
  return (
    <CaseStudy
      slug="ai-agriculture"
      title="AI-Powered Agriculture Platform"
      summary="This project delivers a scalable platform using AI and IoT to optimize crop yields for African farmers. It integrates real-time sensor data, predictive analytics, and automated recommendations to improve productivity and sustainability."
      image={{ src: "/media/portfolio/agriculture.webp", alt: "AI Agriculture" }}
      features={features}
      impact="The platform has helped hundreds of farmers increase yields and reduce resource waste, supporting food security and economic growth in rural communities."
    />
  );
}
