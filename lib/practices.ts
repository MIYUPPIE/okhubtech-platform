/**
 * The four practice pages: AI, web, data and robotics.
 *
 * Each practice used to have three pages: a page on the shared marketing
 * template (/ai, /web, /robotics) or a standalone one (/data), a thin
 * /expertise/<x> page, and a thin /services/<x> page. Three pages on one topic
 * split search ranking three ways and said the same thing in three tones. Now
 * each practice is one page under /services/, rendered by
 * components/PracticePage.tsx from the data below, and every retired route is
 * a 301 (REDIRECTS in lib/site.ts, rules in public/.htaccess).
 *
 * Rules, enforced by scripts/verify-practices.mjs:
 *
 *  - Show the work, do not describe it. Every group names products in
 *    lib/products.ts and portfolio pages that exist. Product names and
 *    taglines render from lib/products.ts; portfolio titles must match the
 *    title each portfolio page sets for itself.
 *  - No figures that are not on file. The retired pages claimed "9 custom
 *    LLMs", "42 edge sites", "100% responsible AI", "14 data lakes" and "280+
 *    real-time pipelines"; none had a source and none moved here.
 *  - Descriptions fit a search result: 70 to 160 characters.
 *
 * Import-free so Node can load it directly in the gate.
 */

export type PracticeId = "ai" | "web" | "data" | "robotics";

export type WorkRef =
  | { readonly kind: "product"; readonly slug: string }
  | {
      readonly kind: "portfolio";
      readonly slug: string;
      /** The title the portfolio page itself uses. */
      readonly title: string;
      /** A file under public/, shown above the card. */
      readonly image?: string;
      /** The technique, in a few words. */
      readonly technique?: string;
      /** One or two sentences on how it was built. */
      readonly summary?: string;
    };

export type WorkGroup = {
  /** @pattern ^[a-z0-9]+(?:-[a-z0-9]+)*$ */
  readonly slug: string;
  /** @minLength 1 */
  readonly title: string;
  /** @minLength 1 */
  readonly summary: string;
  /** @minItems 1 */
  readonly work: readonly WorkRef[];
};

export type PracticeLink = { readonly label: string; readonly href: string; readonly detail: string };

export type Practice = {
  readonly id: PracticeId;
  /** Short title: the page <title> and the services-list name. */
  readonly title: string;
  /** @pattern ^/services/[a-z0-9-]+$ */
  readonly path: string;
  /** 70 to 160 characters.
   * @minLength 70
   * @maxLength 160 */
  readonly description: string;
  /** Card built by scripts/build_media.py. */
  readonly ogSlug: string;
  readonly headline: string;
  readonly intro: string;
  readonly serviceType: readonly string[];
  /** @minItems 1 */
  readonly groups: readonly WorkGroup[];
  readonly stepsTitle: string;
  /** @minItems 3 */
  readonly steps: readonly { readonly title: string; readonly detail: string }[];
  /** Optional "what we work with" grid. */
  readonly stack?: readonly { readonly label: string; readonly value: string }[];
  /** "Where next" links at the foot of the page. */
  /** @minItems 1 */
  readonly learn: readonly PracticeLink[];
  /** Pre-filled WhatsApp text. */
  readonly enquiry: string;
};

const product = (slug: string): WorkRef => ({ kind: "product", slug });

const LEARN_BUILD: PracticeLink = { label: "4IR Bootcamp", href: "/bootcamp", detail: "Robotics and AI, built by hand." };
const LEARN_LAB: PracticeLink = { label: "Research and prototypes", href: "/lab", detail: "What we are working on next." };

export const PRACTICES: readonly Practice[] = [
  {
    id: "ai",
    title: "AI & Machine Learning",
    path: "/services/ai-machine-learning",
    description:
      "AI built in Ibadan: speech in Nigerian languages, computer vision on CCTV, offline language models and prediction systems for businesses and institutions.",
    ogSlug: "ai",
    headline: "AI that speaks our languages and runs where the work is.",
    intro:
      "We build AI that works where our clients are: in Nigerian languages, on cameras already on the wall, on hardware that keeps running when the internet does not. Everything below is something we have built and run.",
    serviceType: ["Machine learning", "Speech recognition", "Computer vision", "Natural language processing", "Language models"],
    groups: [
      {
        slug: "speech",
        title: "Speech and Nigerian languages",
        summary:
          "Speech recognition, transcription and natural voices in Yoruba and other Nigerian languages, for health, learning, live events and media.",
        work: [
          product("nilera"),
          product("loeko"),
          product("yoruba-live-voice"),
          product("transcriber"),
          product("agora"),
          product("griotvid"),
          { kind: "portfolio", slug: "speech-emotion", title: "Speech Emotion Recognition" },
        ],
      },
      {
        slug: "vision",
        title: "Computer vision",
        summary:
          "Detection and tracking on ordinary cameras: intruders on CCTV, shoppers at a shelf, faces and hands at a ballot, signs in a classroom.",
        work: [
          product("smarteyes"),
          product("in-store-vision"),
          product("voting-kiosk"),
          { kind: "portfolio", slug: "sign-language-educator", title: "Sign Language Educator" },
        ],
      },
      {
        slug: "offline",
        title: "Private and offline AI",
        summary:
          "Language models, OCR and transcription that run on your own machine, so the data never leaves the building and the work goes on without internet.",
        work: [product("vasidas"), product("transcriber")],
      },
      {
        slug: "prediction",
        title: "Prediction and assistants",
        summary:
          "Models that flag card fraud, forecast farm yields and match students to courses, and a counselling assistant for people facing gambling harm.",
        work: [
          product("gamblealert"),
          { kind: "portfolio", slug: "credit-card-fraud", title: "Credit Card Fraud Detection" },
          { kind: "portfolio", slug: "ai-agriculture", title: "AI-Powered Agriculture Platform" },
          { kind: "portfolio", slug: "utme-career-advisor", title: "UTME Career Advisor" },
        ],
      },
    ],
    stepsTitle: "How a project runs",
    steps: [
      { title: "Scope", detail: "One conversation to pin down the decision or task the AI must improve, and how we will measure it." },
      { title: "Prototype", detail: "A working model on a sample of your data, so you judge results, not slides." },
      { title: "Build", detail: "The production system: data pipeline, model, interface and the hardware it runs on." },
      { title: "Hand over", detail: "Your team trained to run it, with the evaluation that shows it still works." },
    ],
    learn: [LEARN_BUILD, LEARN_LAB],
    enquiry: "Hello OKHub, I would like to talk about an AI project.",
  },
  {
    id: "web",
    title: "Web & App Development",
    path: "/services/web-design-development",
    description:
      "Web apps, business platforms and WhatsApp services built in Ibadan for Nigerian users, payments and patchy networks. See what we have shipped.",
    ogSlug: "web",
    headline: "Software that works on the phones and networks people actually have.",
    intro:
      "We build web platforms, mobile apps and WhatsApp services for businesses, schools, clinics and government, with Nigerian payments built in and designed to keep working when the signal does not. Everything below is something we have built.",
    serviceType: ["Web application development", "Mobile app development", "WhatsApp integration", "E-commerce"],
    groups: [
      {
        slug: "platforms",
        title: "Platforms that run a business",
        summary:
          "Operations, sales, health and revenue systems with Paystack and Flutterwave payments, background jobs and the admin screens a team uses every day.",
        work: [
          product("logsme"),
          product("alajapa"),
          product("nurpat"),
          product("logod"),
          product("tosaadecworld"),
          { kind: "portfolio", slug: "ecommerce-transformation", title: "E-Commerce Transformation" },
        ],
      },
      {
        slug: "whatsapp",
        title: "Services that live on WhatsApp",
        summary:
          "No app to download: customers, students and patients use the chat they already have, and the system does the work behind it.",
        work: [product("nurseprep"), product("unc"), product("whatsapp-game"), product("nilera")],
      },
      {
        slug: "browser",
        title: "Heavy apps in a browser tab",
        summary:
          "Document and PDF editors, augmented reality and a robotics simulator that run on the device, with nothing to install and files that never leave it.",
        work: [product("pdf-studio"), product("word-web-clone"), product("ar-art-gallery"), product("okrobo")],
      },
      {
        slug: "realtime",
        title: "Maps, calls and low-signal networks",
        summary:
          "Last-mile addressing, video calling and messaging that works across a room with no internet at all.",
        work: [product("parsil"), product("lamiuk"), product("flowtoit")],
      },
    ],
    stepsTitle: "How a project runs",
    steps: [
      { title: "Scope", detail: "Who uses it, on what phone and network, and what has to be true on launch day." },
      { title: "Design", detail: "Screens and flows you can click through before any build starts." },
      { title: "Build", detail: "Working software early and often, on a link you can open, with payments and messaging wired in." },
      { title: "Launch and support", detail: "Deployed, monitored, and your team trained to run it." },
    ],
    learn: [LEARN_LAB, { label: "All products", href: "/products", detail: "Everything we have built, by sector." }],
    enquiry: "Hello OKHub, I would like to talk about a web or app project.",
  },
  {
    id: "data",
    title: "Data Analytics & Science",
    path: "/services/data-analytics-science",
    description:
      "OKHub's data practice: sequence models, computer vision and LLM-backed tools, built to run on small, patchy, real-world data, and taught the same way.",
    ogSlug: "data",
    headline: "Models that run on the data you actually have.",
    intro:
      "Most of the data work that reaches us starts small and messy: a few thousand rows, a sensor that drops out overnight, a spreadsheet someone maintains by hand. We build for that rather than for the dataset we wish existed, and we teach it the same way: the architecture matters less than whether it survives contact with the data you can really get.",
    serviceType: ["Data science", "Machine learning", "Predictive analytics", "Dashboards"],
    groups: [
      {
        slug: "shipped",
        title: "Work we have shipped",
        summary: "Each of these has a page of its own with the full build.",
        work: [
          {
            kind: "portfolio",
            slug: "credit-card-fraud",
            title: "Credit Card Fraud Detection",
            image: "/media/portfolio/credit-card-fraud.webp",
            technique: "ANN + LSTM",
            summary:
              "Sequence modelling over spending history, so a transaction is judged against the behaviour that came before it rather than in isolation. Exposed to banking systems over REST.",
          },
          {
            kind: "portfolio",
            slug: "speech-emotion",
            title: "Speech Emotion Recognition",
            image: "/media/portfolio/speech-emotion.webp",
            technique: "GRU on raw audio",
            summary:
              "Feature extraction straight off the waveform, then a recurrent model over the sequence, because emotion is in how a sentence moves rather than in any single frame of it.",
          },
          {
            kind: "portfolio",
            slug: "sign-language-educator",
            title: "Sign Language Educator",
            image: "/media/portfolio/sign-language-educator.webp",
            technique: "YOLOv8 + CNN",
            summary:
              "Detection to find the hands, classification to read the sign, both sized to run on an edge device so the feedback is immediate and nothing has to leave the room.",
          },
          {
            kind: "portfolio",
            slug: "utme-career-advisor",
            title: "UTME Career Advisor",
            image: "/media/portfolio/utme-career-advisor.webp",
            technique: "Django + LLM",
            summary:
              "Scores and subject combinations matched against real university requirements, with the language model doing the explaining rather than the deciding.",
          },
          {
            kind: "portfolio",
            slug: "ai-agriculture",
            title: "AI-Powered Agriculture Platform",
            image: "/media/portfolio/agriculture.webp",
            technique: "Sensor feeds + prediction",
            summary:
              "Soil and weather telemetry turned into a recommendation a farmer can act on that morning, delivered to a phone rather than a desktop dashboard.",
          },
        ],
      },
    ],
    stepsTitle: "How the practice works",
    steps: [
      {
        title: "Teach",
        detail:
          "Data science is one of the things OKHub teaches, not a service line bolted on afterwards. People arrive with a laptop and leave having trained a model, measured it honestly and put it somewhere it has to keep working.",
      },
      {
        title: "Build",
        detail:
          "The projects above were built the way they were taught: pick the smallest architecture that fits the signal, get it to run end to end, and only then make it faster.",
      },
      {
        title: "Deploy",
        detail:
          "Inference gets pushed to the edge, models get sized to run on the device in the room, and reporting assumes the connection drops. That constraint shapes the design from the start rather than being patched in at the end.",
      },
    ],
    stack: [
      { label: "Sequence models", value: "LSTM, GRU" },
      { label: "Vision", value: "YOLOv8, CNNs" },
      { label: "Language", value: "LLM-backed flows behind Django" },
      { label: "Signals", value: "Audio features, IoT sensor telemetry" },
      { label: "Delivery", value: "REST APIs, dashboards, edge inference" },
      { label: "Where it runs", value: "Phones, edge devices, patchy connections" },
    ],
    learn: [LEARN_BUILD, { label: "AI & Machine Learning", href: "/services/ai-machine-learning", detail: "Speech, vision and offline AI." }],
    enquiry: "Hello OKHub, I would like to talk about a data project.",
  },
  {
    id: "robotics",
    title: "Robotics & Automation",
    path: "/services/robotics-automation",
    description:
      "Robots, IoT and automation designed and built in Ibadan: serving and firefighting robots, smart campus and home systems, and security hardware.",
    ogSlug: "robotics",
    headline: "Machines that move, sense and act, built on our own bench.",
    intro:
      "We design and build robots, sensor networks and automation, from the circuit to the code. Everything below came off our bench, and the same bench is where we teach.",
    serviceType: ["Robotics", "Industrial automation", "IoT systems", "Embedded systems"],
    groups: [
      {
        slug: "robots",
        title: "Robots that move",
        summary:
          "Mobile robots that navigate a room, avoid obstacles and talk to the people around them, in their own language.",
        work: [
          { kind: "portfolio", slug: "serving-robot", title: "Restaurant Serving Robot" },
          { kind: "portfolio", slug: "firefighting-robot", title: "Firefighting Robot" },
          product("yoruba-live-voice"),
        ],
      },
      {
        slug: "automation",
        title: "Automation and IoT",
        summary:
          "Sensors, controllers and the software that reads them: farms, homes, campuses and clinics that report what is happening and act on it.",
        work: [
          { kind: "portfolio", slug: "smart-campus", title: "Smart Campus Automation" },
          { kind: "portfolio", slug: "iot-home", title: "IoT Home Automation" },
          { kind: "portfolio", slug: "hydroponics", title: "Hydroponics Automation" },
          { kind: "portfolio", slug: "ai-health-assistant", title: "Patient Vitals Monitor" },
          product("edugate-os"),
        ],
      },
      {
        slug: "security",
        title: "Security hardware",
        summary:
          "Hardware that turns ordinary cameras into an active guard or a shelf monitor, alongside the CCTV and access control we install.",
        work: [product("oics"), product("in-store-vision")],
      },
      {
        slug: "learning",
        title: "Robotics for learning",
        summary: "A robotics studio that runs with the network off, and the kits and lessons we teach with.",
        work: [product("okrobo")],
      },
    ],
    stepsTitle: "How a build runs",
    steps: [
      { title: "Scope", detail: "What the machine must do, where it will live, and what power and network it will have." },
      { title: "Prototype", detail: "A working bench build you can see and test before we commit to the final design." },
      { title: "Build", detail: "Enclosure, wiring, firmware and the software that monitors it." },
      { title: "Install and train", detail: "Fitted on site, tested with you, and your staff shown how to run and maintain it." },
    ],
    learn: [
      LEARN_BUILD,
      { label: "Robotics kits", href: "/kits", detail: "Tested kits with code and a tutorial." },
      { label: "For schools", href: "/schools", detail: "A robotics lab and trained teachers." },
      { label: "The build log", href: "/studio", detail: "What is on the bench this week." },
      { label: "CCTV & Access Control", href: "/services/cctv-surveillance", detail: "Cameras and door access, installed." },
    ],
    enquiry: "Hello OKHub, I would like to talk about a robotics or automation project.",
  },
];

export const practiceById = (id: PracticeId): Practice => {
  const p = PRACTICES.find((x) => x.id === id);
  if (p === undefined) throw new Error(`lib/practices.ts has no "${id}" practice`);
  return p;
};
