import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/iot-home",
  title: "IoT Home Automation",
  description:
    "A Python-driven smart home system centralising lighting, security and climate control over a local MQTT network.",
  ogSlug: "portfolio",
  ogAlt: "IoT Home Automation: an OKHub project",
});

const features = [
  "Python-based central hub using MQTT protocols",
  "Custom embedded microcontrollers acting as sensor nodes",
  "Machine learning predictive climate control",
  "Real-time security analytics and phone notifications"
] as const;

export default function IoTHomePortfolioPage() {
  return (
    <CaseStudy
      slug="iot-home"
      title="IoT Home Automation"
      summary="A fully integrated smart home ecosystem driven by Python and various embedded systems. It centralizes control over lighting, security, thermodynamics, and energy utilization seamlessly through a local network."
      image={{ src: "/media/portfolio/iot-home.webp", alt: "IoT Home Automation" }}
      features={features}
      impact="Provided robust infrastructure for sustainable, energy-efficient living by drastically cutting down electricity waste and giving homeowners precise remote control over their environment."
    />
  );
}
