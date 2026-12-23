import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { SERVING_ROBOT_ARTIFACTS } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/serving-robot",
  title: "Restaurant Serving Robot",
  description:
    "An Arduino Mega and ESP32 restaurant robot that takes orders in Yoruba, English, Igbo or Hausa, avoids obstacles to the table, and reads the order back.",
  ogSlug: "portfolio-serving-robot",
  ogAlt: "The assembled restaurant serving robot",
});

const specs = [
  { label: "Controller", value: "Arduino Mega 2560" },
  { label: "Connectivity", value: "ESP32 web server, 192.168.4.1" },
  { label: "Sensing", value: "Ultrasonic obstacle, tray weight" },
  { label: "Languages", value: "Yoruba, English, Igbo, Hausa" },
] as const;

const features = [
  "Chassis modelled in CAD, nested for the laser cutter, assembled in house",
  "ESP32 serves the order form and the chef page from its own access point: no restaurant wifi needed",
  "Tray weight starts the delivery; removing it triggers the voice playback",
  "Ordering in Yoruba, English, Igbo or Hausa",
] as const;

export default function ServingRobotPortfolioPage() {
  return (
    <CaseStudy
      slug="serving-robot"
      eyebrow="Robotics · Embedded"
      title="Restaurant Serving Robot"
      summary="A serving robot for restaurants. The diner opens the robot’s own web page, fills the order form and picks a language. The kitchen sees it on a chef page. Put the tray on and the robot drives to the table, steering around whatever is in the way; lift the tray off and it plays the order back in the chosen language and returns to base."
      image={{
        src: "/media/projects/serving-robot/05-assembled-robot.webp",
        alt: "The assembled serving robot: two circular decks on posts, with an ultrasonic sensor mounted on the lower deck",
        fit: "contain",
      }}
      specs={specs}
      features={features}
      artifacts={{ heading: "How it was built", note: "Click any drawing to enlarge", items: SERVING_ROBOT_ARTIFACTS }}
    />
  );
}
