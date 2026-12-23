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

/**
 * The services band on /studio. Static: no animation library, only the
 * cards' pointer glow and the moving border, both of which stop for
 * prefers-reduced-motion in app/globals.css.
 */
const ServicesSection = () => (
  <section className="section-shell" aria-labelledby="studio-services">
    <div className="container-default space-y-16">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
            <span className="rounded-full border border-black/10 px-4 py-1 dark:border-white/10">c4c</span>
            <span className="rounded-full border border-black/10 px-4 py-1 dark:border-white/10">Fourth Industrial Revolution</span>
          </div>
          <h2 id="studio-services" className="font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white">
            Okhub Technology activates Africa’s 4IR future through services and training.
          </h2>
          <p className="text-lg text-black/75 dark:text-white/75">
            Okhub Technology stands at the vanguard of the Fourth Industrial Revolution, delivering a wide array of services and academies tailored to the needs of modern enterprises, governments, and makers.
          </p>
          <p className="text-sm text-black/60 dark:text-white/60">
            Just as every tribe possesses a unique language, every challenge across the continent speaks its own dialect. We decode that language with bespoke technology, policy insight, and talent enablement.
          </p>
          <ul className="flex flex-wrap gap-2">
            {carouselTopics.map((topic) => (
              <li
                key={topic}
                className="rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-sm text-black/70 dark:border-white/10 dark:bg-white/5 dark:text-white/70"
              >
                {topic}
              </li>
            ))}
          </ul>
        </div>
        <div className="moving-border rounded-[2rem] p-[1.5px] shadow-lg">
          <div className="relative space-y-5 overflow-hidden rounded-[calc(2rem-1.5px)] bg-[#f4f1e8] p-8 dark:bg-[#090909]">
            <div className="spotlight-glow" aria-hidden="true" />
            <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
            <div className="relative space-y-5">
              <h3 className="font-display text-2xl font-semibold text-black dark:text-white">
                Experience the Future of Technology with Okhub Innovation
              </h3>
              <p className="text-sm text-black/70 dark:text-white/70">
                Dive into AI, robotics, data, and spatial services engineered to unleash creativity, build sovereign capacity, and accelerate industrial leaps for Africa and beyond.
              </p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn-primary">Join Our Research</button>
                <button type="button" className="btn-secondary">Documentation</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative h-[250px] w-full overflow-hidden rounded-[2rem] border border-black/10 bg-black/90 sm:h-[350px] lg:h-[450px] dark:border-white/10">
        <Image
          src="/media/photos/img-20230629-151725.webp"
          alt="Student-built rover chassis running under green indicator LEDs"
          fill
          sizes="(max-width: 1200px) 100vw, 1200px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" aria-hidden="true" />
        <div className="hero-grid absolute inset-0 opacity-25" aria-hidden="true" />
        <div className="absolute bottom-6 left-6 right-6 text-white sm:bottom-10 sm:left-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#f7b801]">Robotics</p>
          <p className="mt-2 font-display text-2xl sm:text-4xl">Built, wired and tested here.</p>
        </div>
      </div>

      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {innovations.map((innovation, idx) => (
          <li key={innovation.title} className={idx === 0 ? "md:col-span-2" : ""}>
            <SpotlightCard className="h-full">
              <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Research</p>
              <h3 className="mt-3 font-display text-xl font-semibold text-black dark:text-white">{innovation.title}</h3>
              <p className="mt-2 text-sm text-black/70 dark:text-white/70">{innovation.detail}</p>
            </SpotlightCard>
          </li>
        ))}
      </ul>

      <div className="space-y-8">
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
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {serviceCatalog.map((service) => (
            <li key={service.title}>
              <SpotlightCard className="flex h-full flex-col">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-black/10 text-gold-ink dark:border-white/10">
                    <service.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-black dark:text-white">{service.title}</h3>
                    <p className="text-sm text-black/60 dark:text-white/60">{service.tagline}</p>
                  </div>
                </div>
                <ul className="mb-5 mt-4 space-y-2 text-sm text-black/70 dark:text-white/70">
                  {service.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-primary" aria-hidden />
                      {highlight}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/services/${slugMap[service.title] ?? ""}`}
                  className="mt-auto inline-flex items-center gap-1 self-start text-sm font-semibold text-black underline-offset-4 hover:underline dark:text-white"
                >
                  Learn More <ArrowRight className="h-3.5 w-3.5 text-gold-ink" aria-hidden />
                </Link>
              </SpotlightCard>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default ServicesSection;
