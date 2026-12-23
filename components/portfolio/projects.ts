import type { PortfolioSlug } from "@/lib/site";

/**
 * One card per portfolio page, for the /portfolio index and the "more work"
 * row at the foot of every case study.
 *
 * Titles match the `title` each page sets in its own metadata (the same
 * string scripts/verify-practices.mjs checks lib/practices.ts against), so a
 * card never names a project differently from the page it opens. Summaries
 * and tags are the ones app/api/portfolio/route.ts already served; nothing
 * here is new copy.
 *
 * `fit: "contain"` marks a line drawing on white: cropping a block diagram
 * destroys it, so it sits whole on a white ground in both themes.
 */
export type PortfolioProject = {
  readonly slug: PortfolioSlug;
  readonly title: string;
  readonly summary: string;
  readonly image: string;
  readonly alt: string;
  readonly fit: "cover" | "contain";
  readonly tags: readonly string[];
  /** Pages that show schematics, flowcharts or CAD from the build. */
  readonly buildFiles: boolean;
};

export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  {
    slug: "serving-robot",
    title: "Restaurant Serving Robot",
    summary: "ROS-based autonomous navigation robot capable of complex indoor logistics and hospitality.",
    image: "/media/portfolio/serving-robot.webp",
    alt: "The restaurant serving robot",
    fit: "cover",
    tags: ["Robotics", "ROS", "Autonomy"],
    buildFiles: true,
  },
  {
    slug: "ai-health-assistant",
    title: "Patient Vitals Monitor",
    summary:
      "Arduino and ESP8266 vitals monitor: temperature, heart rate and ECG on an LCD, with an SMS alert when a reading goes abnormal.",
    image: "/media/projects/health-monitor/02-block-diagram.webp",
    alt: "Block diagram of the patient vitals monitor",
    fit: "contain",
    tags: ["Arduino", "ESP8266", "Health"],
    buildFiles: true,
  },
  {
    slug: "hydroponics",
    title: "Hydroponics Automation",
    summary: "GSM & IoT driven agricultural infrastructure for precision farming and resource management.",
    image: "/media/portfolio/hydroponics.webp",
    alt: "Hydroponics automation system",
    fit: "cover",
    tags: ["AgriTech", "IoT", "GSM"],
    buildFiles: true,
  },
  {
    slug: "ai-agriculture",
    title: "AI-Powered Agriculture Platform",
    summary: "A scalable platform using AI and IoT to optimize crop yields for African farmers.",
    image: "/media/portfolio/agriculture.webp",
    alt: "AI Agriculture",
    fit: "cover",
    tags: ["AI", "IoT", "Agriculture"],
    buildFiles: false,
  },
  {
    slug: "smart-campus",
    title: "Smart Campus Automation",
    summary: "End-to-end automation and digital twin for a university campus, improving security and efficiency.",
    image: "/media/portfolio/smart-campus.webp",
    alt: "Smart Campus",
    fit: "cover",
    tags: ["Automation", "Digital Twin", "Education"],
    buildFiles: false,
  },
  {
    slug: "ecommerce-transformation",
    title: "E-Commerce Transformation",
    summary: "Modern e-commerce platform with integrated payment and logistics for local businesses.",
    image: "/media/portfolio/ecommerce.webp",
    alt: "E-Commerce Transformation",
    fit: "cover",
    tags: ["Web", "E-Commerce", "Logistics"],
    buildFiles: false,
  },
  {
    slug: "utme-career-advisor",
    title: "UTME Career Advisor",
    summary: "Django + LLM-based academic guidance platform assisting students with robust career paths.",
    image: "/media/portfolio/utme-career-advisor.webp",
    alt: "UTME Career Advisor",
    fit: "cover",
    tags: ["Education", "Django", "LLMs"],
    buildFiles: false,
  },
  {
    slug: "sign-language-educator",
    title: "Sign Language Educator",
    summary: "Computer vision AI system using YOLO and CNNs to facilitate immersive sign language education.",
    image: "/media/portfolio/sign-language-educator.webp",
    alt: "Sign Language Educator",
    fit: "cover",
    tags: ["Computer Vision", "YOLO", "CNN"],
    buildFiles: false,
  },
  {
    slug: "credit-card-fraud",
    title: "Credit Card Fraud Detection",
    summary: "ANN & LSTM-based platform providing real-time, high-accuracy financial fraud prevention.",
    image: "/media/portfolio/credit-card-fraud.webp",
    alt: "Credit Card Fraud Detection",
    fit: "cover",
    tags: ["Finance", "ANN", "LSTM"],
    buildFiles: false,
  },
  {
    slug: "speech-emotion",
    title: "Speech Emotion Recognition",
    summary: "GRU-based audio analysis AI extracting complex human emotional insights from speech nuances.",
    image: "/media/portfolio/speech-emotion.webp",
    alt: "Speech Emotion Recognition",
    fit: "cover",
    tags: ["Audio", "GRU", "NLP"],
    buildFiles: false,
  },
  {
    slug: "iot-home",
    title: "IoT Home Automation",
    summary: "Python and embedded systems driving smart home networking, seamless device control, and analytics.",
    image: "/media/portfolio/iot-home.webp",
    alt: "IoT Home Automation",
    fit: "cover",
    tags: ["Python", "IoT", "Embedded"],
    buildFiles: false,
  },
  {
    slug: "firefighting-robot",
    title: "Firefighting Robot",
    summary: "Vision-based robotic safety system tracking heat signatures to mitigate severe hazards autonomously.",
    image: "/media/portfolio/firefighting-robot.webp",
    alt: "Firefighting Robot",
    fit: "cover",
    tags: ["Robotics", "Computer Vision", "Safety"],
    buildFiles: false,
  },
];

export function projectBySlug(slug: PortfolioSlug): PortfolioProject {
  const found = PORTFOLIO_PROJECTS.find((p) => p.slug === slug);
  if (found === undefined) throw new Error(`No portfolio card for "${slug}"`);
  return found;
}

/** The next `count` projects after `slug`, wrapping round, so every page links on. */
export function relatedProjects(slug: PortfolioSlug, count = 3): PortfolioProject[] {
  const at = PORTFOLIO_PROJECTS.findIndex((p) => p.slug === slug);
  return Array.from({ length: Math.min(count, PORTFOLIO_PROJECTS.length - 1) }, (_, i) => {
    return PORTFOLIO_PROJECTS[(at + 1 + i) % PORTFOLIO_PROJECTS.length]!;
  });
}
