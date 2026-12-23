/**
 * What /about and /contact say.
 *
 * One content document, "pages", with a part per page: the PHP API stores it
 * and the admin edits it under Site content > About and Contact pages. PAGES
 * below is the seed the API imports and the copy the build falls back to.
 * app/[page]/page.tsx renders it through components/company/CompanyPageView.tsx,
 * which swaps in the admin's latest copy after load.
 *
 * Rules, enforced by scripts/verify-pages.mjs on this file, on what the API
 * sends at build time, and (copied into the contract) on every admin save:
 *
 *  - No typed figures or contact details. Counts and contact details come
 *    from the data files through {tokens}: "{productCount}", "{email}". No
 *    "500+" figures or impact claims nothing on file backs.
 *  - Only the tokens in PAGE_TOKENS exist; an unknown one is refused.
 *  - A link is a page the site has ("/products"), a file under public/
 *    ("/media/docs/x.pdf"), or one of {mailto}, {tel}, {whatsapp},
 *    {instagram}, {facebook}.
 *
 * Import-free so Node can load it directly in the gate; the page fills the
 * tokens from the data files (lib/page-facts.ts).
 */

/** A button or row link. */
export type PageLink = {
  /** @minLength 2 */
  readonly label: string;
  /**
   * A page on this site (/products), a file under public/, or one of
   * {mailto}, {tel}, {whatsapp}, {instagram}, {facebook}.
   * @pattern ^(/|\{(mailto|tel|whatsapp|instagram|facebook)\}$)
   */
  readonly href: string;
};

/** A large value with a label and a caption: the about figures, the contact hero rows. */
export type PageFigure = {
  /** @minLength 2 */
  readonly label: string;
  /** Use a token for a count or a contact detail, e.g. {productCount}, {phone}. @minLength 1 */
  readonly value: string;
  /** @minLength 2 */
  readonly caption: string;
  /**
   * Makes the row a link. Leave out for none.
   * @pattern ^(/|\{(mailto|tel|whatsapp|instagram|facebook)\}$)
   */
  readonly href?: string;
};

/** A heading, a paragraph and numbered points. */
export type PageSection = {
  /** @minLength 2 */
  readonly eyebrow: string;
  /** @minLength 5 */
  readonly title: string;
  /** @minLength 20 */
  readonly description: string;
  /** @minItems 1 */
  readonly bullets: readonly string[];
};

/** The top of each page and its search listing. */
export type PageHead = {
  readonly seo: {
    /** Browser tab and search result title, before " | OKHub Technology". @minLength 2 @maxLength 45 */
    readonly title: string;
    /** Search result snippet. Takes effect on the next build. @minLength 70 @maxLength 160 */
    readonly description: string;
  };
  /** Small line above the heading. @minLength 2 */
  readonly badge: string;
  /** @minLength 10 */
  readonly title: string;
  /** @minLength 20 */
  readonly description: string;
  readonly cta: PageLink;
  readonly secondaryCta: PageLink;
  /** @minItems 1 @maxItems 4 */
  readonly highlights: readonly PageFigure[];
  /** @minItems 1 @maxItems 4 */
  readonly sections: readonly PageSection[];
  /** "Keep reading" rows. */
  readonly resources: readonly PageLink[];
};

export type AboutPage = PageHead & {
  /** The hero picture. */
  readonly photo: {
    /** A file under public/media/. @pattern ^/media/.+\.(webp|jpg|jpeg|png|avif)$ */
    readonly src: string;
    /** @minLength 10 */
    readonly alt: string;
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly caption: string;
  };
  /** The story section under the two lists. */
  readonly story: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 40 */
    readonly body: string;
    /** Mission, vision and the like. @minItems 1 */
    readonly statements: readonly { readonly heading: string; readonly detail: string }[];
    /** What makes OKHub different, numbered. @minItems 1 */
    readonly signals: readonly { readonly title: string; readonly copy: string }[];
  };
  /** The closing panel. Its first button is the page's main button. */
  readonly closing: {
    /** @minLength 5 */
    readonly title: string;
    /** The second button, to /contact. @minLength 2 */
    readonly contactLabel: string;
  };
};

/** A way to reach OKHub; the kind picks the icon and the link. */
export type ContactChannel = {
  readonly kind: "email" | "phone" | "whatsapp" | "visit" | "instagram" | "facebook" | "bank";
  /** @minLength 2 */
  readonly title: string;
  /** @minLength 2 */
  readonly detail: string;
  /** @minLength 2 */
  readonly meta: string;
};

export type ContactPage = PageHead & {
  /**
   * The message WhatsApp opens with, wherever {whatsapp} links. The site adds
   * one space after it, so the visitor carries on typing.
   * @minLength 5
   */
  readonly whatsappMessage: string;
  /** The message form (also on /studio). Its field names are the API's and stay fixed. */
  readonly form: {
    /** @minLength 2 */
    readonly eyebrow: string;
    /** @minLength 5 */
    readonly title: string;
    /** @minLength 20 */
    readonly intro: string;
    /** Starts the line that offers the email address and phone number instead. @minLength 5 */
    readonly fallback: string;
    /** What the message is about. The value is what the API files it under. @minItems 1 @maxItems 3 */
    readonly options: readonly {
      readonly value: "PARTNER" | "ENROLL" | "SUPPORT";
      /** @minLength 2 */
      readonly label: string;
      /** @minLength 10 */
      readonly summary: string;
    }[];
  };
  /** "Direct channels". @minItems 1 */
  readonly channels: readonly ContactChannel[];
};

export type CompanyPages = {
  readonly about: AboutPage;
  readonly contact: ContactPage;
};

/**
 * The {tokens} copy may use. lib/page-facts.ts fills each from a data file,
 * so a count or a contact detail is never typed twice.
 */
export const PAGE_TOKENS = {
  productCount: "number of products in the catalogue",
  sectorCount: "number of sectors the products cover",
  sectors: 'the sectors, e.g. "commerce, health, and agriculture"',
  bootcampCount: "number of builds in the current bootcamp cohort",
  guideSize: "size of the robotics guide PDF, e.g. 1.2 MB",
  email: "the email address",
  phone: "the phone number",
  location: "the office address",
  locationShort: "the short location, e.g. Ibadan, Nigeria",
  bankName: "the bank",
  bankAccountName: "the bank account name",
  bankAccountNumber: "the bank account number",
  mailto: "link: email us",
  tel: "link: call us",
  whatsapp: "link: WhatsApp us, with the contact page's opening message",
  instagram: "link: the Instagram profile",
  facebook: "link: the Facebook page",
} as const;

export type PageToken = keyof typeof PAGE_TOKENS;

/** The tokens that may stand in for a link. */
export const LINK_TOKENS: readonly PageToken[] = ["mailto", "tel", "whatsapp", "instagram", "facebook"];

/** Replace each {token} with its value. Unknown tokens are left as typed. */
export function fillPageTokens(text: string, facts: Readonly<Record<PageToken, string>>): string {
  return text.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) =>
    Object.hasOwn(facts, name) ? facts[name as PageToken] : whole,
  );
}

/** A copy of a value with every string's tokens filled. */
export function fillDeep<T>(value: T, facts: Readonly<Record<PageToken, string>>): T {
  if (typeof value === "string") return fillPageTokens(value, facts) as T;
  if (Array.isArray(value)) return value.map((v: unknown) => fillDeep(v, facts)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillDeep(v, facts)])) as T;
  }
  return value;
}

export const PAGES: CompanyPages = {
  about: {
    seo: {
      title: "About Us",
      description:
        "OKHub Technology is a training and engineering company in Mokola, Ibadan, building AI, robotics, security and software systems for Nigeria.",
    },
    badge: "About OKHub",
    title: "Whatever the problem is, we build for it.",
    description:
      "OKHub Technology trains people and builds systems, out of the same building in Ibadan. Robotics and AI are part of that work. They are not the whole of it.",
    cta: { label: "See the products", href: "/products" },
    secondaryCta: { label: "Talk to us", href: "/contact" },
    photo: {
      src: "/media/video/students-actuator-class-poster.webp",
      alt: "Students building an actuator circuit during a practical robotics class",
      eyebrow: "In the room",
      caption: "Building Africa\u2019s Future, Today.",
    },
    highlights: [
      {
        label: "Products shipped",
        value: "{productCount}",
        caption:
          "Across {sectorCount} sectors, from a voting kiosk to a business platform to a nursing exam prep tool. See them at /products.",
      },
      {
        label: "Bootcamp builds",
        value: "{bootcampCount}",
        caption: "Robots and systems the current 4IR Bootcamp cohort is building right now.",
      },
      { label: "Where we are", value: "{locationShort}", caption: "{location}" },
    ],
    sections: [
      {
        eyebrow: "What we do",
        title: "Two things, in the same building",
        description:
          "We train people in software and hardware, and we build systems for people who need them. Neither is the marketing arm of the other: the same engineers do both.",
        bullets: [
          "Cohort training that ships a real, working build before it certifies.",
          "Client and product work across {sectors}.",
          "Trainees work on real client problems, not simulated ones.",
        ],
      },
      {
        eyebrow: "How we build",
        title: "For the constraints that are actually there",
        description:
          "Most of the places this software runs do not have the reliable power, bandwidth or budget that a lot of tooling assumes. We design for the network and hardware people actually have, not the ones we wish they had.",
        bullets: [
          "Offline-first where a connection cannot be guaranteed: data syncs when it returns.",
          "Edge inference over cloud dependency, where the hardware allows it.",
          "WhatsApp and SMS as first-class interfaces, because that is where the users already are.",
        ],
      },
    ],
    story: {
      eyebrow: "About OKHub",
      title: "We teach the skills, then build with them.",
      body: "OKHub Technology trains people and builds systems, out of the same building in Ibadan. The work spans commerce, health, agriculture, civic tech and more. Robotics is one part of it, not the whole of it. Trainees work on real problems, not exercises invented for a classroom.",
      statements: [
        { heading: "Mission", detail: "Give people the tools and the confidence to build." },
        { heading: "Vision", detail: "Communities that build their own technology." },
        {
          heading: "Why OKHub exists",
          detail: "Imported solutions do not survive local conditions. We build for the conditions we have.",
        },
      ],
      signals: [
        {
          title: "Built in Nigeria",
          copy: "Every product in the catalogue solves a Nigerian problem, for Nigerian conditions.",
        },
        {
          title: "Built for local rules",
          copy: "Software and hardware built to the regulations that actually apply, not retrofitted to them.",
        },
        { title: "Teach it, build it, ship it", copy: "The same engineers who train a cohort ship the client work." },
        { title: "Community-first pedagogy", copy: "Students, schools and industry, in the same room." },
      ],
    },
    resources: [
      {
        label: "A Beginner's Guide to Autonomous Robots (PDF, {guideSize})",
        href: "/media/docs/beginners-guide-to-autonomous-robots.pdf",
      },
      { label: "See the current bootcamp cohort", href: "/bootcamp" },
      { label: "See the hardware and research work", href: "/portfolio" },
    ],
    closing: { title: "Have a problem that needs building?", contactLabel: "Contact us" },
  },
  contact: {
    seo: {
      title: "Contact",
      description:
        "Call, WhatsApp or email OKHub Technology in Mokola, Ibadan, for training places, CCTV and access control quotes, kits, or a system you need built.",
    },
    badge: "Contact",
    title: "Tell us what you want to build, or learn.",
    description:
      "One inbox, one number, one team. Whether it is a cohort place, a system you need built, or a programme you want to back, it all comes to the same place and a person reads it.",
    cta: { label: "Email {email}", href: "{mailto}" },
    secondaryCta: { label: "WhatsApp", href: "{whatsapp}" },
    whatsappMessage: "Hi OKHub, I would like to talk about",
    highlights: [
      { label: "Call or WhatsApp", value: "{phone}", caption: "Same number for both.", href: "{tel}" },
      { label: "Email", value: "{email}", caption: "Reaches the whole team, not a queue.", href: "{mailto}" },
      { label: "Find us", value: "Ibadan", caption: "{location}" },
    ],
    sections: [
      {
        eyebrow: "What we take on",
        title: "Three kinds of conversation",
        description:
          "The form below routes on which of these you pick. Say which one you are in the first line and we can skip a round of questions.",
        bullets: [
          "Training: cohort places, team upskilling, school and campus programmes.",
          "Build: AI, robotics, web, data and networking work, from prototype to deployed system.",
          "Support: funding or sponsoring scholarships, labs and community builds.",
        ],
      },
      {
        eyebrow: "Before you write",
        title: "What helps us reply properly",
        description:
          "A short brief beats a long one. These four lines are usually enough for us to come back with something concrete rather than a request for more detail.",
        bullets: [
          "What you are trying to build or learn, in plain terms.",
          "When you need it by, and whether a budget is already set.",
          "Who else is involved: team, school, vendor, funder.",
          "Anything already built or bought that we should work around.",
        ],
      },
    ],
    form: {
      eyebrow: "Contact & Collaboration",
      title: "Send us a message.",
      intro:
        "Pick what you are here for, tell us what you need, and a person will come back to you. Nothing here is automated away.",
      fallback: "Prefer not to use the form?",
      options: [
        {
          value: "PARTNER",
          label: "Build something",
          summary: "You have a system, product or deployment you want us to build.",
        },
        { value: "ENROLL", label: "Join a programme", summary: "Cohort places for individuals, teams, schools and campuses." },
        { value: "SUPPORT", label: "Back a programme", summary: "Fund or sponsor scholarships, labs and community builds." },
      ],
    },
    channels: [
      { kind: "email", title: "Email", detail: "{email}", meta: "Training, projects, partnerships. All of it." },
      { kind: "phone", title: "Call", detail: "{phone}", meta: "Speak to someone directly." },
      { kind: "whatsapp", title: "WhatsApp", detail: "{phone}", meta: "Fastest route for a quick question." },
      { kind: "visit", title: "Visit", detail: "Ibadan", meta: "{location}" },
      { kind: "instagram", title: "Instagram", detail: "@okhubtech", meta: "Build videos and cohort work as it happens." },
      { kind: "facebook", title: "Facebook", detail: "@okhubtech", meta: "Announcements, intakes and events." },
      {
        kind: "bank",
        title: "Bank transfer",
        detail: "{bankAccountNumber} \u00b7 {bankName}",
        meta: "Account name: {bankAccountName}. For course fees and invoices. Send the receipt to {email}.",
      },
    ],
    resources: [
      { label: "See what we do", href: "/services" },
      { label: "Recent work", href: "/portfolio" },
    ],
  },
};
