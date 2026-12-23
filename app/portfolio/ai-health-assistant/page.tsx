import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { HEALTH_MONITOR_ARTIFACTS } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/ai-health-assistant",
  title: "Patient Vitals Monitor",
  description:
    "An Arduino and ESP8266 vitals monitor reading temperature, heart rate and ECG, showing them on an LCD and sending an SMS when a reading goes abnormal.",
  ogSlug: "portfolio-ai-health-assistant",
  ogAlt: "The patient vitals monitor block diagram",
});

const specs = [
  { label: "Controller", value: "Arduino + ESP8266" },
  { label: "Sensors", value: "Temperature, heart rate, ECG" },
  { label: "Local readout", value: "I2C character LCD" },
  { label: "Alerting", value: "Twilio SMS on abnormal reading" },
] as const;

const features = [
  "Readings shown locally, so the device is useful with no network",
  "Sensor loop and network loop split across two controllers",
  "Abnormal-condition check runs before the alert is sent, not after",
] as const;

export default function VitalsMonitorPortfolioPage() {
  return (
    <CaseStudy
      slug="ai-health-assistant"
      eyebrow="Health · Embedded"
      title="Patient Vitals Monitor"
      summary="A bedside monitor built from parts a clinic can actually source. An Arduino reads temperature, heart rate and ECG and puts them on an LCD. An ESP8266 takes the same readings over serial, publishes them to a small web server, and sends an SMS the moment a reading goes out of range, so nobody has to be standing at the bedside to know."
      image={{
        src: "/media/projects/health-monitor/02-block-diagram.webp",
        alt: "Block diagram: temperature, heart rate and ECG sensors into an Arduino, out to an LCD and an ESP8266 that sends a Twilio SMS",
        fit: "contain",
      }}
      specs={specs}
      features={features}
      artifacts={{ heading: "How it was built", note: "Click any drawing to enlarge", items: HEALTH_MONITOR_ARTIFACTS }}
    />
  );
}
