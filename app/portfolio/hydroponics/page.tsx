import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { HYDROPONICS_ARTIFACTS } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/hydroponics",
  title: "Hydroponics Automation",
  description:
    "An Arduino Nano hydroponics controller that reads pH, water level, gas, temperature and light, runs a pump and grow light, and reports over GSM.",
  ogSlug: "portfolio-hydroponics",
  ogAlt: "The hydroponics automation schematic",
});

const specs = [
  { label: "Controller", value: "Arduino Nano" },
  { label: "Sensing", value: "pH, water level, MQ-2 gas, LM35, LDR" },
  { label: "Actuation", value: "Water pump, grow light" },
  { label: "Reporting", value: "SIM900D GSM, no broadband needed" },
] as const;

const features = [
  "Runs the water cycle from live pH and water-level readings",
  "Grow light driven by the ambient light sensor, not a timer",
  "Dedicated SMPS rail so sensors and pump do not fight for power",
  "GSM alerts, designed for sites with no broadband",
] as const;

export default function HydroponicsPortfolioPage() {
  return (
    <CaseStudy
      slug="hydroponics"
      eyebrow="Agriculture · Embedded"
      title="Hydroponics Automation"
      summary="A grow controller for places without reliable internet. One Arduino Nano watches pH, water level, air quality, temperature and light, runs the pump and the grow light against those readings, and reports out over GSM rather than assuming there is a router in the building."
      image={{ src: "/media/portfolio/hydroponics.webp", alt: "Hydroponics automation system" }}
      specs={specs}
      features={features}
      artifacts={{ heading: "How it was built", note: "Click to enlarge", items: HYDROPONICS_ARTIFACTS }}
    />
  );
}
