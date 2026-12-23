/**
 * What /studio says: the robotics and training floor that used to be the
 * home page.
 *
 * One content document, "studio": the PHP API stores it and the admin edits
 * it under Site content > Studio page. STUDIO below is the seed the API
 * imports and the copy the build falls back to. The footage, photographs and
 * clips stay in lib/media.ts (scripts/verify-studio.mjs checks every clip
 * ships); the cohort's builds are the "bootcamp-projects" collection.
 *
 * Rules, enforced by scripts/verify-programmes.mjs on this file, on what the API
 * sends at build time, and (copied into the contract) on every admin save:
 *
 *  - No typed figures. The two number strips pick what to count ("products",
 *    "kits", ...) and the page counts it; copy writes {BuildCount}. This
 *    page used to show "500+ trained", "120 projects", "10 partners" and an
 *    impact strip of "5,200 jobs enabled"; nothing on file backs any of it.
 *  - No "N+" figure, award or impact claim, and no typed price.
 *  - Every link opens a page the site has.
 *
 * Import-free so Node can load it directly in the gates.
 */

/** A link. Internal only: the gate checks it opens a page the site has. */
export type StudioLink = {
  /** @minLength 2 */
  readonly label: string;
  /** @pattern ^/ */
  readonly href: string;
};

/** What a number counts. The number itself is never typed. */
export type StudioCount = "products" | "portfolio" | "kits" | "bootcamp";

export type StudioStat = {
  readonly count: StudioCount;
  /** @minLength 2 */
  readonly label: string;
};

export type StudioLevel = {
  /** Which footage group. Its clips come from lib/media.ts. Each appears once. */
  readonly id: "primary" | "secondary" | "bootcamp" | "training";
  /** @minLength 2 */
  readonly heading: string;
  /** @minLength 5 */
  readonly title: string;
  /** @minLength 10 */
  readonly blurb: string;
};

export type StudioResearch = {
  /** @minLength 3 */
  readonly title: string;
  /** @minLength 10 */
  readonly detail: string;
};

export type StudioService = {
  /** @minLength 3 */
  readonly title: string;
  /** @minLength 3 */
  readonly tagline: string;
  /** @minItems 1 */
  readonly highlights: readonly string[];
  /** Picks the icon. */
  readonly icon: "globe" | "chart" | "brain" | "layers" | "bot" | "plane" | "video" | "zap" | "shield" | "network" | "activity";
  /** The service page. @pattern ^/ */
  readonly href: string;
};

export type StudioContent = {
  readonly seo: {
    /** @minLength 5 @maxLength 60 */
    readonly title: string;
    /** @minLength 70 @maxLength 160 */
    readonly description: string;
  };
  readonly hero: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** The headline, one line per entry. @minItems 1 @maxItems 3 */
    readonly title: readonly string[];
    /** @minLength 10 */
    readonly intro: string;
    readonly primary: StudioLink;
    readonly secondary: StudioLink;
    /** The bold word before the main clip's caption. @minLength 2 */
    readonly clipLabel: string;
    /** Counted figures under the intro. Leave empty for none. @maxItems 4 */
    readonly stats: readonly StudioStat[];
  };
  readonly showreel: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 5 */
    readonly intro: string;
  };
  readonly levels: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 10 */
    readonly intro: string;
    /** @minItems 4 @maxItems 4 */
    readonly items: readonly StudioLevel[];
  };
  readonly buildLog: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 10 */
    readonly intro: string;
  };
  readonly bootcamp: {
    /** Small line above the cohort's name. @minLength 2 */
    readonly status: string;
    /** @minLength 10 */
    readonly intro: string;
    /** @minLength 2 */
    readonly buildsLabel: string;
    /** @minLength 2 */
    readonly youtubeLabel: string;
  };
  readonly numbers: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minItems 1 @maxItems 4 */
    readonly items: readonly StudioStat[];
    /** Small print under the strip. @minLength 10 */
    readonly note: string;
  };
  readonly services: {
    /** The small line above the heading, one part per entry. @minItems 1 @maxItems 3 */
    readonly kicker: readonly string[];
    /** @minLength 10 */
    readonly title: string;
    /** @minLength 20 */
    readonly lead: string;
    /** @minLength 20 */
    readonly body: string;
    /** Topic chips. */
    readonly topics: readonly string[];
    readonly card: {
      /** @minLength 5 */
      readonly title: string;
      /** @minLength 20 */
      readonly body: string;
      /** Button labels. @maxItems 2 */
      readonly buttons: readonly string[];
    };
    /** @minLength 2 */
    readonly photoKicker: string;
    /** @minLength 5 */
    readonly photoTitle: string;
    /** @minLength 2 */
    readonly researchEyebrow: string;
    readonly research: readonly StudioResearch[];
    /** @minLength 2 */
    readonly catalogueEyebrow: string;
    /** @minLength 5 */
    readonly catalogueTitle: string;
    /** @minLength 20 */
    readonly catalogueIntro: string;
    readonly catalogueButton: StudioLink;
    /** The link text on every service row. @minLength 2 */
    readonly serviceLinkLabel: string;
    /** @minItems 1 */
    readonly catalogue: readonly StudioService[];
  };
  readonly cta: {
    /** @minLength 3 */
    readonly title: string;
    readonly primary: StudioLink;
    readonly secondary: StudioLink;
  };
};

/** The {tokens} /studio copy may use. lib/programme-facts.ts fills each from the data. */
export const STUDIO_TOKENS = {
  cohortName: "the bootcamp's name, e.g. 4IR Bootcamp",
  buildCount: 'number of bootcamp builds as a word, e.g. "six"',
  BuildCount: 'the same, capitalised, e.g. "Six"',
} as const;

export const STUDIO: StudioContent = {
  seo: {
    title: "The Studio",
    description:
      "The robotics and training floor at OKHub, Ibadan: the build log, the showreel, the current bootcamp cohort and the services that come out of the bench.",
  },
  hero: {
    eyebrow: "The studio: AI · Robotics · Engineering",
    title: ["We train minds and", "build the machines."],
    intro: "Hands-on AI and robotics training, and the systems to go with it.",
    primary: { label: "See what we do", href: "/services" },
    secondary: { label: "Talk to us", href: "/contact" },
    clipLabel: "In class",
    stats: [
      { count: "bootcamp", label: "Builds this cohort" },
      { count: "kits", label: "Tested kits" },
      { count: "products", label: "Products" },
    ],
  },
  showreel: {
    eyebrow: "In the classroom",
    title: "Taught with hardware in hand.",
    intro: "Sound on for the showreel.",
  },
  levels: {
    eyebrow: "The floor, by level",
    title: "Who's in the footage.",
    intro: "Primary and secondary classes, the {cohortName} cohort, and the wider training archive underneath.",
    items: [
      { id: "primary", heading: "Primary", title: "Building the first robot.", blurb: "Motors, wheels and a chassis kit, assembled by hand." },
      { id: "secondary", heading: "Secondary", title: "Block code driving real hardware.", blurb: "From the editor to a breadboard that actually lights up." },
      { id: "bootcamp", heading: "Bootcamp", title: "The 4IR cohort's own builds.", blurb: "What the free 3-Saturday programme turns into by week three." },
      { id: "training", heading: "Training", title: "The wider archive.", blurb: "Vision, actuators and the case for teaching any of this at all." },
    ],
  },
  buildLog: {
    eyebrow: "Build log",
    title: "What leaves the bench.",
    intro: "Offline AI assistants, sensor rigs, and rovers, built and tested in house.",
  },
  bootcamp: {
    status: "Running now",
    intro: "{BuildCount} builds this cohort. Each one works by the end.",
    buildsLabel: "See the builds",
    youtubeLabel: "YouTube",
  },
  numbers: {
    eyebrow: "By the numbers",
    items: [
      { count: "products", label: "Products you can use today" },
      { count: "portfolio", label: "Portfolio projects" },
      { count: "kits", label: "Tested robotics kits" },
      { count: "bootcamp", label: "Builds in the current cohort" },
    ],
    note: "Every number here is counted from what is on this site today, not estimated.",
  },
  services: {
    kicker: ["c4c", "Fourth Industrial Revolution"],
    title: "Okhub Technology activates Africa’s 4IR future through services and training.",
    lead:
      "Okhub Technology stands at the vanguard of the Fourth Industrial Revolution, delivering a wide array of services and academies tailored to the needs of modern enterprises, governments, and makers.",
    body:
      "Just as every tribe possesses a unique language, every challenge across the continent speaks its own dialect. We decode that language with bespoke technology, policy insight, and talent enablement.",
    topics: [
      "Data Science & Analysis", "4IR", "AI", "Web", "App", "Robot", "CCTV", "Drone", "Training", "Service", "Coding",
      "Programming", "Building", "Simulation", "Research", "Data", "Vision", "Digital Twins", "Isaac Sim", "ROS 2", "Cosmos",
    ],
    card: {
      title: "Experience the Future of Technology with Okhub Innovation",
      body: "Dive into AI, robotics, data, and spatial services engineered to unleash creativity, build sovereign capacity, and accelerate industrial leaps for Africa and beyond.",
      buttons: ["Join Our Research", "Documentation"],
    },
    photoKicker: "Robotics",
    photoTitle: "Built, wired and tested here.",
    researchEyebrow: "Research",
    research: [
      { title: "Digital Twin & Isaac Simulation", detail: "Virtual replicas that simulate and tune real sites before anyone builds them." },
      { title: "ROS 2 & Cosmos Orchestration", detail: "Fleets of robots that coordinate on ROS 2." },
      { title: "Personalized 3D Printed Nutrition", detail: "Printed food matched to local diets." },
      { title: "Energy-Generating Wearables", detail: "Movement charges the kit you carry." },
      { title: "AI-Enhanced Genomic Sequencing", detail: "AI-guided genomics, fast enough to matter." },
    ],
    catalogueEyebrow: "Services",
    catalogueTitle: "Comprehensive 4IR services and academies.",
    catalogueIntro:
      "From AI copilots to renewable energy systems, we architect, train, and deploy the core capabilities modern Africa needs to thrive in the Fourth Industrial Revolution.",
    catalogueButton: { label: "Learn More", href: "/services" },
    serviceLinkLabel: "Learn More",
    catalogue: [
      {
        title: "Web Design & Development",
        tagline: "Immersive, high-performance web ecosystems",
        highlights: ["Responsive experience systems built for low-bandwidth realities", "Enterprise-grade platforms engineered for scalability"],
        icon: "globe",
        href: "/services/web-design-development",
      },
      {
        title: "Data Analytics & Science",
        tagline: "Make informed decisions from complex signals",
        highlights: ["Big data pipelines with realtime dashboards", "Advanced science workflows for deep problem solving"],
        icon: "chart",
        href: "/services/data-analytics-science",
      },
      {
        title: "AI & Machine Learning",
        tagline: "Automation, prediction, and optimization",
        highlights: ["Custom copilots for ministries and enterprises", "Predictive models to steer policy and operations"],
        icon: "brain",
        href: "/services/ai-machine-learning",
      },
      {
        title: "3D Technologies",
        tagline: "Design, prototyping, and manufacturing",
        highlights: ["3D design studios and additive printing labs", "Rapid prototyping for health, agri, and mobility"],
        icon: "layers",
        href: "/services/3d-technologies",
      },
      {
        title: "Robotics & Automation",
        tagline: "Intelligent machines for industry",
        highlights: ["Industrial + commercial robotics deployments", "IoT innovation for smart, connected systems"],
        icon: "bot",
        href: "/services/robotics-automation",
      },
      {
        title: "Drone Technology",
        tagline: "Aerial intelligence + training",
        highlights: ["Surveys, inspections, precision agriculture", "Certified training for professional pilots"],
        icon: "plane",
        href: "/services/drone-technology",
      },
      {
        title: "CCTV & Access Control",
        tagline: "Training, purchase and installation",
        highlights: ["Installer and operator courses on working equipment", "Cameras, readers and locks supplied and installed to your site"],
        icon: "video",
        href: "/services/cctv-surveillance",
      },
      {
        title: "Renewable Energy",
        tagline: "Sustainable infrastructure",
        highlights: ["Solar, wind, and hybrid system architecture", "Consulting + integration for grid independence"],
        icon: "zap",
        href: "/services/renewable-energy",
      },
      {
        title: "Cybersecurity",
        tagline: "Secure-by-design posture",
        highlights: ["Threat modeling, SOC design, and zero-trust", "Resilience testing for national platforms"],
        icon: "shield",
        href: "/services/cybersecurity",
      },
      {
        title: "Networking",
        tagline: "Reliable connectivity",
        highlights: ["Custom networks for campuses + data centers", "Secure comms enabling mission-critical work"],
        icon: "network",
        href: "/services/networking",
      },
      {
        title: "Digital Marketing",
        tagline: "Data-backed storytelling",
        highlights: ["SEO, social, and content strategies", "Analytics-driven campaign optimization"],
        icon: "activity",
        href: "/services/digital-marketing",
      },
    ],
  },
  cta: {
    title: "Start something.",
    primary: { label: "Talk to us", href: "/contact" },
    secondary: { label: "See services", href: "/services" },
  },
};
