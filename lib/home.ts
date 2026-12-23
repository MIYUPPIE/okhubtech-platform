/**
 * What the home page says, and to whom.
 *
 * The home page has one job: send each visitor to the part of OKHub that
 * earns from them or serves them, in as few clicks as possible. Three kinds of
 * visitor arrive: people buying (businesses, estates, institutions), people
 * learning (individuals and schools), and everyone else (partners, funders,
 * talent, press). Each gets a lane with its own call to action.
 *
 * Rules, enforced by scripts/verify-home.mjs:
 *
 *  - Every number on the home page is computed from a data file (lib/kits.ts,
 *    lib/nfc.ts, lib/products.ts, lib/site.ts, lib/bootcamp.ts), never typed.
 *    No "500+ learners", no "15 awards": nothing on file backs them.
 *  - Every href resolves to a page in the export.
 *  - CCTV and access control is on the page, with all three of its tracks.
 *
 * Import-free so Node can load it directly in the gate; the page joins it
 * to the data files.
 */

export type HomeLink = { readonly label: string; readonly href: string };

export type Audience = {
  readonly id: "business" | "learners" | "schools" | "partners";
  readonly kicker: string;
  readonly title: string;
  readonly pitch: string;
  readonly links: readonly HomeLink[];
  readonly cta: HomeLink;
};

export const HOME_TITLE = "OKHub Technology: Tech Training, CCTV & Robotics in Ibadan";

/** Under 160 characters, so search results show it whole. */
export const HOME_DESCRIPTION =
  "Tech training, CCTV and access control installation, robotics kits, NFC cards and software from OKHub Technology, Mokola, Ibadan, Nigeria.";

/** A hero button. Internal links only: the gate checks they resolve. */
export type HeroLink = {
  /** @minLength 2 */
  readonly label: string;
  /** @pattern ^/ */
  readonly href: string;
};

/**
 * The home page hero: what the PHP API stores as the "home-hero" document
 * and the admin edits under Content > Home page hero.
 */
export type HomeHero = {
  /**
   * Small uppercase line above the headline. Leave it out for none; it was
   * removed on 2026-12-23 at the owner's request.
   * @minLength 1
   */
  readonly eyebrow?: string;
  /** @minLength 10 */
  readonly headline: string;
  /** @minLength 40 */
  readonly summary: string;
  readonly primary: HeroLink;
  readonly secondary: HeroLink;
};

export const HERO: HomeHero = {
  headline: "We train people, secure sites and build the technology Nigeria runs on.",
  summary:
    "OKHub Technology installs CCTV and access control, trains technicians, students and teachers, sells tested robotics kits and smart NFC cards, and builds AI, data and web systems for businesses, schools and institutions.",
  primary: { label: "Get a quote", href: "/contact" },
  secondary: { label: "Start training", href: "/bootcamp" },
};

export const AUDIENCES: readonly Audience[] = [
  {
    id: "business",
    kicker: "For businesses and estates",
    title: "Secure the site. Digitise the work.",
    pitch: "Cameras and door access installed and handed over, smart cards for your team, and software built around how you already work.",
    links: [
      { label: "CCTV & access control", href: "/services/cctv-surveillance" },
      { label: "NFC business cards and tags", href: "/nfc" },
      { label: "Software products", href: "/products" },
      { label: "All services", href: "/services" },
    ],
    cta: { label: "Book a survey", href: "/services/cctv-surveillance#installation" },
  },
  {
    id: "learners",
    kicker: "For learners",
    title: "Learn by building real things.",
    pitch: "Robotics, AI and security systems taught on working hardware, from first circuit to a finished project you can show.",
    links: [
      { label: "4IR Bootcamp", href: "/bootcamp" },
      { label: "CCTV and access control courses", href: "/services/cctv-surveillance#training" },
      { label: "Kits to learn at home", href: "/kits" },
      { label: "The build log", href: "/studio" },
    ],
    cta: { label: "Join the bootcamp", href: "/bootcamp" },
  },
  {
    id: "schools",
    kicker: "For schools",
    title: "A robotics and AI lab, run by your own teachers.",
    pitch: "Teacher training, a JSS1 to SS3 pathway and tested kits, with OKHub alongside your staff until they run it alone.",
    links: [
      { label: "The schools programme", href: "/schools" },
      { label: "Lab packs", href: "/schools#lab-packs" },
      { label: "Kits catalogue", href: "/kits" },
    ],
    cta: { label: "Get a proposal", href: "/schools" },
  },
  {
    id: "partners",
    kicker: "Partners, funders and talent",
    title: "Build with us.",
    pitch: "Sponsor a cohort, fund a lab, commission research, or bring a project we can build together.",
    links: [
      { label: "About OKHub", href: "/about" },
      { label: "Research and prototypes", href: "/lab" },
      { label: "Portfolio", href: "/portfolio" },
    ],
    cta: { label: "Talk to us", href: "/contact" },
  },
];

export const SECURITY_BAND = {
  kicker: "CCTV & Access Control",
  title: "Cameras that record what matters. Doors that open for the right people.",
  summary:
    "Training, purchase and installation, for homes, estates, schools, offices, shops and warehouses. Every install is surveyed first and handed over with your staff trained.",
  href: "/services/cctv-surveillance",
} as const;

export const PRACTICES: readonly HomeLink[] = [
  { label: "AI & machine learning", href: "/services/ai-machine-learning" },
  { label: "Data analytics", href: "/services/data-analytics-science" },
  { label: "Web & app development", href: "/services/web-design-development" },
  { label: "Robotics & automation", href: "/services/robotics-automation" },
  { label: "Computer vision", href: "/services/ai-machine-learning#vision" },
  { label: "Drones", href: "/services/drone-technology" },
  { label: "Networking", href: "/services/networking" },
  { label: "Cybersecurity", href: "/services/cybersecurity" },
  { label: "Renewable energy", href: "/services/renewable-energy" },
  { label: "3D design & printing", href: "/services/3d-technologies" },
  { label: "Digital marketing", href: "/services/digital-marketing" },
];
