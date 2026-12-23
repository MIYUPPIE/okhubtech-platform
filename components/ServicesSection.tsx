import Link from "next/link";
import {
  ActivitySquare,
  ArrowRight,
  Brain,
  Bot,
  Globe,
  Layers3,
  LineChart,
  Network,
  Plane,
  ShieldCheck,
  Video,
  Zap,
} from "lucide-react";
import Image from "next/image";

import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";

const carouselTopics = [
  "Data Science & Analysis",
  "4IR",
  "AI",
  "Web",
  "App",
  "Robot",
  "CCTV",
  "Drone",
  "Training",
  "Service",
  "Coding",
  "Programming",
  "Building",
  "Simulation",
  "Research",
  "Data",
  "Vision",
  "Digital Twins",
  "Isaac Sim",
  "ROS 2",
  "Cosmos",
];

const innovations = [
  {
    title: "Digital Twin & Isaac Simulation",
    detail: "Virtual replicas that simulate and tune real sites before anyone builds them.",
  },
  {
    title: "ROS 2 & Cosmos Orchestration",
    detail: "Fleets of robots that coordinate on ROS 2.",
  },
  {
    title: "Personalized 3D Printed Nutrition",
    detail: "Printed food matched to local diets.",
  },
  {
    title: "Energy-Generating Wearables",
    detail: "Movement charges the kit you carry.",
  },
  {
    title: "AI-Enhanced Genomic Sequencing",
    detail: "AI-guided genomics, fast enough to matter.",
  },
];

const serviceCatalog = [
  {
    title: "Web Design & Development",
    tagline: "Immersive, high-performance web ecosystems",
    highlights: [
      "Responsive experience systems built for low-bandwidth realities",
      "Enterprise-grade platforms engineered for scalability",
    ],
    icon: Globe,
  },
  {
    title: "Data Analytics & Science",
    tagline: "Make informed decisions from complex signals",
    highlights: [
      "Big data pipelines with realtime dashboards",
      "Advanced science workflows for deep problem solving",
    ],
    icon: LineChart,
  },
  {
    title: "AI & Machine Learning",
    tagline: "Automation, prediction, and optimization",
    highlights: [
      "Custom copilots for ministries and enterprises",
      "Predictive models to steer policy and operations",
    ],
    icon: Brain,
  },
  {
    title: "3D Technologies",
    tagline: "Design, prototyping, and manufacturing",
    highlights: [
      "3D design studios and additive printing labs",
      "Rapid prototyping for health, agri, and mobility",
    ],
    icon: Layers3,
  },
  {
    title: "Robotics & Automation",
    tagline: "Intelligent machines for industry",
    highlights: [
      "Industrial + commercial robotics deployments",
      "IoT innovation for smart, connected systems",
    ],
    icon: Bot,
  },
  {
    title: "Drone Technology",
    tagline: "Aerial intelligence + training",
    highlights: [
      "Surveys, inspections, precision agriculture",
      "Certified training for professional pilots",
    ],
    icon: Plane,
  },
  {
    title: "CCTV & Access Control",
    tagline: "Training, purchase and installation",
    highlights: [
      "Installer and operator courses on working equipment",
      "Cameras, readers and locks supplied and installed to your site",
    ],
    icon: Video,
  },
  {
    title: "Renewable Energy",
    tagline: "Sustainable infrastructure",
    highlights: [
      "Solar, wind, and hybrid system architecture",
      "Consulting + integration for grid independence",
    ],
    icon: Zap,
  },
  {
    title: "Cybersecurity",
    tagline: "Secure-by-design posture",
    highlights: [
      "Threat modeling, SOC design, and zero-trust",
      "Resilience testing for national platforms",
    ],
    icon: ShieldCheck,
  },
  {
    title: "Networking",
    tagline: "Reliable connectivity",
    highlights: [
      "Custom networks for campuses + data centers",
      "Secure comms enabling mission-critical work",
    ],
    icon: Network,
  },
  {
    title: "Digital Marketing",
    tagline: "Data-backed storytelling",
    highlights: [
      "SEO, social, and content strategies",
      "Analytics-driven campaign optimization",
    ],
    icon: ActivitySquare,
  },
];

/** Page slugs for the catalogue titles above; every one is in SERVICE_SLUGS. */
const slugMap: Record<string, string> = {
  "Web Design & Development": "web-design-development",
  "Data Analytics & Science": "data-analytics-science",
  "AI & Machine Learning": "ai-machine-learning",
  "3D Technologies": "3d-technologies",
  "Robotics & Automation": "robotics-automation",
  "Drone Technology": "drone-technology",
  "CCTV & Access Control": "cctv-surveillance",
  "Renewable Energy": "renewable-energy",
  "Cybersecurity": "cybersecurity",
  "Networking": "networking",
  "Digital Marketing": "digital-marketing",
};

const RULE = "border-[#d6d6d1] dark:border-white/10";
const ROW = `grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 gap-y-4 border-t py-8 sm:grid-cols-[4rem_1fr_auto] ${RULE}`;
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The services band on /studio. Static, no animation: an intro on the
 * 12-column grid, one wide photograph, then the research themes and the
 * service catalogue as numbered rows.
 */
const ServicesSection = () => (
  <section className="section-shell" aria-labelledby="studio-services">
    <div className="container-default space-y-24">
      <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="flex flex-wrap gap-x-3 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
            <span>c4c</span>
            <span aria-hidden>/</span>
            <span>Fourth Industrial Revolution</span>
          </p>
          <h2
            id="studio-services"
            className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
          >
            Okhub Technology activates Africa’s 4IR future through services and training.
          </h2>
          <p className="mt-6 text-lg text-black/70 dark:text-white/70">
            Okhub Technology stands at the vanguard of the Fourth Industrial Revolution, delivering a wide array of services and academies tailored to the needs of modern enterprises, governments, and makers.
          </p>
          <p className="mt-4 text-base text-black/65 dark:text-white/65">
            Just as every tribe possesses a unique language, every challenge across the continent speaks its own dialect. We decode that language with bespoke technology, policy insight, and talent enablement.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {carouselTopics.map((topic) => (
              <li key={topic} className={`rounded-full border px-3 py-1 text-sm text-black/70 dark:text-white/70 ${RULE}`}>
                {topic}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 lg:self-end">
          <SpotlightCard className="p-8">
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
              Experience the Future of Technology with Okhub Innovation
            </h3>
            <p className="mt-4 text-base text-black/70 dark:text-white/70">
              Dive into AI, robotics, data, and spatial services engineered to unleash creativity, build sovereign capacity, and accelerate industrial leaps for Africa and beyond.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" className="btn-primary">Join Our Research</button>
              <button type="button" className="btn-secondary">Documentation</button>
            </div>
          </SpotlightCard>
        </div>
      </div>

      <figure>
        <div className="relative h-[250px] w-full overflow-hidden rounded-xl bg-black/90 sm:h-[350px] lg:h-[450px]">
          <Image
            src="/media/photos/img-20230629-151725.webp"
            alt="Student-built rover chassis running under green indicator LEDs"
            fill
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover object-center"
          />
        </div>
        <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-4">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Robotics</span>
          <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
            Built, wired and tested here.
          </span>
        </figcaption>
      </figure>

      <ol className={`border-b ${RULE}`}>
        {innovations.map((innovation, idx) => (
          <li key={innovation.title} className={ROW}>
            <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{num(idx)}</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Research</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                {innovation.title}
              </h3>
            </div>
            <p className="col-start-2 max-w-sm text-base text-black/65 sm:col-start-3 dark:text-white/65">{innovation.detail}</p>
          </li>
        ))}
      </ol>

      <div>
        <SectionHeader
          id="studio-services-catalogue"
          eyebrow="Services"
          title="Comprehensive 4IR services and academies."
          intro="From AI copilots to renewable energy systems, we architect, train, and deploy the core capabilities modern Africa needs to thrive in the Fourth Industrial Revolution."
          action={
            <Link href="/services" className="btn-secondary">
              Learn More
            </Link>
          }
        />
        <ol className={`mt-12 border-b ${RULE}`}>
          {serviceCatalog.map((service, idx) => (
            <li key={service.title} className={ROW}>
              <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{num(idx)}</span>
              <div>
                <div className="flex items-center gap-3">
                  <service.icon className="h-5 w-5 shrink-0 text-black/60 dark:text-white/60" aria-hidden />
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                    {service.title}
                  </h3>
                </div>
                <p className="mt-2 text-lg text-black/65 dark:text-white/65">{service.tagline}</p>
                <ul className="mt-4 space-y-2 text-base text-black/70 dark:text-white/70">
                  {service.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3">
                      <span className="mt-[0.7em] h-px w-3 shrink-0 bg-black/40 dark:bg-white/40" aria-hidden />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={`/services/${slugMap[service.title] ?? ""}`}
                className="col-start-2 inline-flex items-center gap-1.5 self-start text-base font-medium text-[#0e0e0e] underline-offset-4 hover:underline sm:col-start-3 dark:text-white"
              >
                Learn More <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

export default ServicesSection;
