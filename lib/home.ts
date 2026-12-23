/**
 * What the home page says, and to whom.
 *
 * The home page has one job: send each visitor to the part of OKHub that
 * earns from them or serves them, in as few clicks as possible. Three kinds of
 * visitor arrive: people buying (businesses, estates, institutions), people
 * learning (individuals and schools), and everyone else (partners, funders,
 * talent, press). Each gets a lane with its own call to action.
 *
 * The whole page is one content document, "home": the PHP API stores it and
 * the admin edits it under Site content > Home page. HOME below is the seed
 * the API imports and the copy the build falls back to.
 *
 * Rules, enforced by scripts/verify-home.mjs on this file, on what the API
 * sends at build time, and (copied into the contract) on every admin save:
 *
 *  - No typed figures. Prices and counts come from the data files through
 *    {tokens}: write "From {kitFrom}", never "From N38,000". No "500+
 *    learners", no "15 awards": nothing on file backs them.
 *  - Only the tokens in HOME_TOKENS exist; an unknown one is refused.
 *  - Every href opens a page the site has.
 *  - CCTV and access control is on the page, with all three of its tracks.
 *
 * Import-free so Node can load it directly in the gate; the page joins it
 * to the data files (lib/home-facts.ts).
 */

/** A link. Internal only: the gate checks it opens a page the site has. */
export type HomeLink = {
  /** @minLength 2 */
  readonly label: string;
  /** @pattern ^/ */
  readonly href: string;
};

/** Kept as an alias: the hero's buttons are ordinary home links. */
export type HeroLink = HomeLink;

export type HomeHero = {
  /**
   * Small uppercase line above the headline. Leave it out for none.
   * @minLength 1
   */
  readonly eyebrow?: string;
  /** @minLength 10 */
  readonly headline: string;
  /** @minLength 40 */
  readonly summary: string;
  readonly primary: HomeLink;
  readonly secondary: HomeLink;
};

export type Audience = {
  /** Picks the icon. Each lane uses a different one. */
  readonly id: "business" | "learners" | "schools" | "partners";
  /** @minLength 2 */
  readonly kicker: string;
  /** @minLength 5 */
  readonly title: string;
  /** @minLength 20 */
  readonly pitch: string;
  /** @minItems 1 */
  readonly links: readonly HomeLink[];
  readonly cta: HomeLink;
};

export type ShopOffer = {
  /** @pattern ^/ */
  readonly href: string;
  /** @minLength 2 */
  readonly kicker: string;
  /** Large line. Use {kitFrom} or {nfcFrom} for a price. @minLength 2 */
  readonly price: string;
  /** @minLength 10 */
  readonly text: string;
  /** @minLength 2 */
  readonly cta: string;
};

export type ProofItem = {
  /** Which count to show. The number itself is never typed. */
  readonly count: "products" | "portfolio" | "kits" | "bootcamp";
  /** @minLength 3 */
  readonly label: string;
  /** @pattern ^/ */
  readonly href: string;
};

export type FaqItem = {
  /** @minLength 5 */
  readonly q: string;
  /** @minLength 10 */
  readonly a: string;
};

export type HomeContent = {
  readonly seo: {
    /** Browser tab and search result title. @minLength 20 @maxLength 70 */
    readonly title: string;
    /** Search result snippet. Under 160 characters so it shows whole. @minLength 70 @maxLength 160 */
    readonly description: string;
  };
  readonly hero: HomeHero;
  readonly audiences: {
    /** @minLength 5 */
    readonly heading: string;
    /** @minItems 1 @maxItems 4 */
    readonly items: readonly Audience[];
  };
  readonly security: {
    /** @minLength 2 */
    readonly kicker: string;
    /** @minLength 10 */
    readonly title: string;
    /** @minLength 20 */
    readonly summary: string;
    /** @minLength 2 */
    readonly buttonLabel: string;
    /** @minLength 2 */
    readonly whatsappLabel: string;
    /** The message WhatsApp opens with. @minLength 5 */
    readonly whatsappMessage: string;
  };
  readonly shop: {
    /** @minLength 3 */
    readonly heading: string;
    /** @minItems 1 @maxItems 3 */
    readonly offers: readonly ShopOffer[];
    /** Small print under the cards. @minLength 10 */
    readonly note: string;
  };
  readonly proof: {
    /** @minItems 1 @maxItems 4 */
    readonly items: readonly ProofItem[];
  };
  readonly office: {
    /** @minLength 3 */
    readonly title: string;
    /** @minLength 10 */
    readonly intro: string;
  };
  readonly practices: {
    /** @minLength 3 */
    readonly heading: string;
    /** @minLength 2 */
    readonly buttonLabel: string;
    /** @minItems 1 */
    readonly items: readonly HomeLink[];
  };
  readonly reels: {
    /** @minLength 3 */
    readonly heading: string;
  };
  readonly faq: {
    /** @minLength 3 */
    readonly heading: string;
    /** @minItems 1 */
    readonly items: readonly FaqItem[];
  };
  readonly cta: {
    /** @minLength 3 */
    readonly title: string;
    /** @minLength 10 */
    readonly body: string;
    /** "Prefer to read first?" links under the body. */
    readonly readFirst: readonly HomeLink[];
    /** @minLength 2 */
    readonly whatsappLabel: string;
  };
};

/**
 * The {tokens} copy may use. lib/home-facts.ts fills each from a data file,
 * so a price or count on the page is always the one on file.
 */
export const HOME_TOKENS = {
  kitFrom: "lowest kit price, e.g. N38,000",
  kitCount: "number of kits in the catalogue",
  kitTopDiscount: "largest school discount, e.g. 15%",
  kitDiscounts: 'every discount tier, e.g. "10% off 10 or more, 15% off 20 or more"',
  kitSupport: "the kit support promise",
  kitDelivery: "the kit delivery promise",
  kitPayment: "the kit payment promise",
  nfcFrom: "lowest NFC unit price",
  courses: 'the CCTV courses, e.g. "an installer course and a technician course"',
  bootcampBuilds: "the current bootcamp builds, comma separated",
  location: "the office address",
  phone: "the phone number",
  email: "the email address",
} as const;

export type HomeToken = keyof typeof HOME_TOKENS;

/** Replace each {token} with its value. Unknown tokens are left as typed. */
export function fillTokens(text: string, facts: Readonly<Record<HomeToken, string>>): string {
  return text.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) =>
    Object.hasOwn(facts, name) ? facts[name as HomeToken] : whole,
  );
}

export const HOME: HomeContent = {
  seo: {
    title: "OKHub Technology: Tech Training, CCTV & Robotics in Ibadan",
    description:
      "Tech training, CCTV and access control installation, robotics kits, NFC cards and software from OKHub Technology, Mokola, Ibadan, Nigeria.",
  },
  hero: {
    headline: "We train people, secure sites and build the technology Nigeria runs on.",
    summary:
      "OKHub Technology installs CCTV and access control, trains technicians, students and teachers, sells tested robotics kits and smart NFC cards, and builds AI, data and web systems for businesses, schools and institutions.",
    primary: { label: "Get a quote", href: "/contact" },
    secondary: { label: "Start training", href: "/bootcamp" },
  },
  audiences: {
    heading: "What brings you to OKHub?",
    items: [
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
    ],
  },
  security: {
    kicker: "CCTV & Access Control",
    title: "Cameras that record what matters. Doors that open for the right people.",
    summary:
      "Training, purchase and installation, for homes, estates, schools, offices, shops and warehouses. Every install is surveyed first and handed over with your staff trained.",
    buttonLabel: "See CCTV & access control",
    whatsappLabel: "Quote on WhatsApp",
    whatsappMessage: "Hello OKHub, I would like a quote for CCTV and access control.",
  },
  shop: {
    heading: "Order today",
    offers: [
      {
        href: "/kits",
        kicker: "Robotics kits",
        price: "From {kitFrom}",
        text: "{kitCount} tested kits with a free tutorial. {kitSupport} Schools save up to {kitTopDiscount}.",
        cta: "Shop kits",
      },
      {
        href: "/nfc",
        kicker: "NFC cards and tags",
        price: "From {nfcFrom} each",
        text: "Tap-to-share business cards, key fobs, stickers and wristbands. Design yours and see the price as you go.",
        cta: "Design a card",
      },
      {
        href: "/services/cctv-surveillance#purchase",
        kicker: "Security equipment",
        price: "Quoted to your site",
        text: "Cameras, recorders, card and fingerprint readers, locks, and backup power, chosen to work together.",
        cta: "See equipment",
      },
    ],
    note: "Kit and card prices are the current catalogue prices; NFC volume pricing applies to larger orders.",
  },
  proof: {
    items: [
      { count: "products", label: "Products you can use today", href: "/products" },
      { count: "portfolio", label: "Portfolio projects", href: "/portfolio" },
      { count: "kits", label: "Tested robotics kits", href: "/kits" },
      { count: "bootcamp", label: "Builds in the current bootcamp", href: "/bootcamp" },
    ],
  },
  office: {
    title: "Walk around the office",
    intro: "Every station is a door into part of the business. Click one, or take the tour.",
  },
  practices: {
    heading: "Everything else we build",
    buttonLabel: "All services",
    items: [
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
    ],
  },
  reels: { heading: "What came off the bench lately." },
  faq: {
    heading: "Questions people ask us",
    items: [
      { q: "Where is OKHub Technology?", a: "{location}. Call or WhatsApp {phone}, or email {email}." },
      {
        q: "Do you install CCTV and access control?",
        a: "Yes. We survey the site, supply the cameras, recorders, readers and locks, install them, and hand over with every camera view and door tested and your staff trained. Send us the site details for a quote.",
      },
      {
        q: "Can I learn to install CCTV and access control?",
        a: "Yes. We run {courses}, taught on working equipment, at our Ibadan base or on your site.",
      },
      { q: "What do students build in the 4IR Bootcamp?", a: "{bootcampBuilds}." },
      { q: "Do you deliver robotics kits outside Ibadan?", a: "Yes. {kitDelivery} {kitPayment}" },
      {
        q: "Do schools get a discount on kits?",
        a: "Yes: {kitDiscounts}, counted across the whole order. Schools can also take a full lab pack with teacher training.",
      },
    ],
  },
  cta: {
    title: "Tell us what you need.",
    body: "A site to secure, a team to train, a school lab, or a system to build. One inbox, one number, and somebody who answers both.",
    readFirst: [
      { label: "About OKHub", href: "/about" },
      { label: "the build log", href: "/studio" },
      { label: "the contact page", href: "/contact" },
    ],
    whatsappLabel: "WhatsApp us",
  },
};
