/**
 * CCTV and access control: training, purchase and installation.
 *
 * Everything /services/cctv-surveillance says lives here, so the page is only
 * layout. scripts/verify-security.mjs enforces the rules below.
 *
 * Rules:
 *
 *  - No prices. Camera, recorder and lock prices follow the exchange rate, so
 *    a figure published here would be wrong within weeks. Every offer is
 *    quoted against a survey or a written spec.
 *  - No brand names, dealer or partner claims, certifications or warranty
 *    terms. None of them is on file; each would be a promise the page cannot
 *    back up.
 *  - Every track (training, purchase, installation) covers both CCTV and
 *    access control: that is the offer.
 *  - Links are internal routes the site exports, checked by the gate.
 *
 * Import-free so Node can load it directly in the gate.
 */

export type SecurityTrackId = "training" | "purchase" | "installation";

export type SecurityTrack = {
  /** Also the anchor on the page. */
  readonly id: SecurityTrackId;
  readonly title: string;
  /** One line under the title. */
  readonly tagline: string;
  readonly summary: string;
  /** @minItems 3 */
  readonly points: readonly string[];
  /** Pre-filled WhatsApp text for an enquiry about this track. */
  readonly enquiry: string;
};

export type Course = {
  /** @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$ */
  readonly slug: string;
  readonly title: string;
  /** Who it is for, in one line. */
  readonly audience: string;
  /** @minItems 5 */
  readonly modules: readonly string[];
  /** What a trainee can do at the end. */
  readonly outcome: string;
};

export type EquipmentGroup = {
  /** @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$ */
  readonly slug: string;
  readonly title: string;
  /** @minItems 2 */
  readonly items: readonly string[];
};

export type Step = { readonly title: string; readonly detail: string };

export type SecurityLink = { readonly label: string; readonly href: string; readonly detail: string };

export const SERVICE_TITLE = "CCTV & Access Control";

export const SECURITY_TRACKS: readonly SecurityTrack[] = [
  {
    id: "training",
    title: "Training",
    tagline: "Courses for the people who install the systems and the people who run them.",
    summary:
      "Hands-on courses in CCTV and access control, taught on working equipment on a bench: every trainee wires, configures and fault-finds a camera system and a controlled door themselves.",
    points: [
      "An installer course for technicians, electricians and IT staff moving into security systems.",
      "An operator course for guards, front-desk and facility staff who watch cameras, pull footage and manage door access.",
      "Run at our Ibadan base or on your site, for one person or a whole team.",
    ],
    enquiry: "Hello OKHub, I would like details of your CCTV and access control training.",
  },
  {
    id: "purchase",
    title: "Purchase",
    tagline: "The cameras, recorders, readers and locks, chosen for your site.",
    summary:
      "We supply complete CCTV and access control systems and the parts to extend one you already have. Every list is matched to the site first, so you do not pay for cameras that cannot see what matters or locks your doors cannot take.",
    points: [
      "Quoted against your site or your installer's written spec.",
      "Supply only, or supply with installation.",
      "Parts checked to work together before they leave us: camera to recorder, reader to controller, lock to power supply.",
    ],
    enquiry: "Hello OKHub, I would like a quote for CCTV and access control equipment.",
  },
  {
    id: "installation",
    title: "Installation",
    tagline: "Surveyed, installed, tested and handed over with your staff trained.",
    summary:
      "We install CCTV and access control for homes, estates, schools, offices, shops and warehouses: survey, design, cabling, mounting, configuration, and a handover where every camera view and every door is checked with you before we leave.",
    points: [
      "New systems, extensions, and repairs or re-configuration of systems someone else installed.",
      "Power planned for outages: backup batteries and UPS sized to keep recording and keep doors safe.",
      "Phone viewing set up securely, with passwords handed to the owner, not kept by the installer.",
    ],
    enquiry: "Hello OKHub, I would like a site survey for CCTV and access control installation.",
  },
];

export const COURSES: readonly Course[] = [
  {
    slug: "installer",
    title: "Installer course",
    audience: "Technicians, electricians and IT staff who will design and install systems.",
    modules: [
      "How a system fits together: cameras, recorder, storage, power, network and viewing.",
      "Analogue HD and IP cameras: choosing resolution, lens and night range for a given spot.",
      "Cabling: coax and Cat6, PoE, distance limits, termination and testing.",
      "NVR and DVR setup: channels, recording schedules, motion events, retention and drive sizing.",
      "Remote viewing done safely: strong passwords, firmware updates, no default logins, no open ports.",
      "Access control hardware: card, PIN, fingerprint and face readers, controllers, magnetic locks, electric strikes, exit buttons and door contacts.",
      "Fail-safe and fail-secure locking, and keeping fire exits usable when the power goes.",
      "Users, time schedules, audit logs and time attendance.",
      "Power for Nigerian conditions: UPS, battery backup, surge protection and solar.",
      "Fault finding, maintenance visits and handing a system over to its owner.",
    ],
    outcome:
      "Plans, installs and commissions a multi-camera system and a controlled door, and can find and fix the common faults.",
  },
  {
    slug: "operator",
    title: "Operator course",
    audience: "Guards, front-desk, facility and admin staff who run a system day to day.",
    modules: [
      "Live view, camera layouts and what each view is for.",
      "Playback: finding an event fast by time, camera and motion search.",
      "Exporting footage so it can be handed to management or the police intact.",
      "Adding, suspending and removing users, cards and fingerprints at a door.",
      "Reading access logs and attendance reports.",
      "Daily checks: every camera recording, clock correct, drive healthy, doors locking.",
      "What to do when a camera goes dark, a door will not lock, or the power fails.",
    ],
    outcome: "Runs the system day to day, retrieves evidence on request, and reports faults before they cost footage.",
  },
];

export const EQUIPMENT: readonly EquipmentGroup[] = [
  {
    slug: "cameras",
    title: "Cameras",
    items: [
      "IP cameras, indoor and outdoor",
      "Analogue HD cameras for coax runs",
      "PTZ cameras for wide yards and car parks",
      "Solar and 4G cameras for sites with no power or cable",
    ],
  },
  {
    slug: "recording",
    title: "Recording and viewing",
    items: [
      "NVRs and DVRs sized to your camera count",
      "Surveillance-rated hard drives sized to the days of footage you need",
      "Monitors and phone viewing set up",
    ],
  },
  {
    slug: "access",
    title: "Access control",
    items: [
      "Card, PIN, fingerprint and face readers",
      "Standalone door units and networked controllers",
      "Magnetic locks, electric strikes, exit buttons and door contacts",
      "Video door phones and intercoms",
      "Time attendance terminals",
    ],
  },
  {
    slug: "power-network",
    title: "Power and network",
    items: [
      "PoE switches and network cabling",
      "UPS, backup batteries and surge protection",
      "Lock power supplies with battery backup",
      "Cable, conduit, boxes and mounting hardware",
    ],
  },
];

export const INSTALL_STEPS: readonly Step[] = [
  {
    title: "Site survey",
    detail:
      "We walk the site with you: what each camera must see, which doors need control, where cable can run, and what the power is like.",
  },
  {
    title: "Design and quote",
    detail:
      "A written plan with camera positions, door list, storage days and power backup, and a quote that matches it line by line.",
  },
  {
    title: "Install",
    detail: "Cabling, mounting, recorder and controller setup, readers and locks fitted, users and schedules loaded.",
  },
  {
    title: "Test and hand over",
    detail:
      "Each camera view signed off with you, each door tested with the power on and off, staff walked through daily use, and every password handed to the owner.",
  },
  {
    title: "Support",
    detail: "Fault calls, maintenance visits and extensions when the site grows.",
  },
];

/** What we need to quote, for any of the three tracks. */
export const QUOTE_CHECKLIST: readonly string[] = [
  "The kind of site: home, estate, school, office, shop, warehouse or other.",
  "Roughly how many areas need cameras and how many doors or gates need control.",
  "Indoor, outdoor, or both.",
  "Any equipment already in place, and whether it works.",
  "Power: grid hours, generator, inverter or solar.",
  "How many days of footage you need to keep.",
  "Who needs to view cameras or manage doors from a phone.",
  "Your town or city, and when you want it done.",
  "For training: how many people, and whether they will install or operate.",
];

/** Our own products that sit on top of a CCTV system. */
export const RELATED: readonly SecurityLink[] = [
  {
    label: "SmartEyes",
    href: "/products/smarteyes",
    detail: "Edge AI that turns cameras into real-time alerts for intrusion, loitering and unusual movement.",
  },
  {
    label: "OICS",
    href: "/products/oics",
    detail: "A guard box beside the recorder that warns intruders by voice and calls the owner.",
  },
];

/**
 * The whole page as one document: what the PHP API stores under the
 * "security" key and what /services/cctv-surveillance renders. Field names
 * follow the constants above so the gate can check either.
 */
export type SecurityContent = {
  /** @minItems 3 */
  readonly SECURITY_TRACKS: readonly SecurityTrack[];
  /** @minItems 2 */
  readonly COURSES: readonly Course[];
  /** @minItems 1 */
  readonly EQUIPMENT: readonly EquipmentGroup[];
  /** @minItems 4 */
  readonly INSTALL_STEPS: readonly Step[];
  /** @minItems 5 */
  readonly QUOTE_CHECKLIST: readonly string[];
  readonly RELATED: readonly SecurityLink[];
};

export const SECURITY_CONTENT: SecurityContent = {
  SECURITY_TRACKS,
  COURSES,
  EQUIPMENT,
  INSTALL_STEPS,
  QUOTE_CHECKLIST,
  RELATED,
};
