/**
 * AI & Machine Learning: the one page for it.
 *
 * Three pages used to cover this: /ai (the shared marketing template),
 * /expertise/ai-ml and /services/ai-machine-learning. They split search
 * ranking three ways and said the same thing in three tones. Both of the
 * first two now 301 to /services/ai-machine-learning (see REDIRECTS in
 * lib/site.ts and public/.htaccess).
 *
 * Rules, enforced by scripts/verify-ai.mjs:
 *
 *  - Show the work, do not describe it. Every capability names products in
 *    lib/products.ts and portfolio pages that exist; the page renders their
 *    own names and taglines, so nothing here can drift from them.
 *  - No numbers that are not on file. /ai claimed "9 custom LLMs", "42 edge
 *    sites" and "100% responsible AI"; none had a source, and none moved here.
 *
 * Import-free so Node can load it directly in the gate.
 */

export const AI_TITLE = "AI & Machine Learning";
export const AI_PATH = "/services/ai-machine-learning";

/** Under 160 characters. */
export const AI_DESCRIPTION =
  "AI built in Ibadan: speech in Nigerian languages, computer vision on CCTV, offline language models and prediction systems for businesses and institutions.";

export const AI_INTRO =
  "We build AI that works where our clients are: in Nigerian languages, on cameras already on the wall, on hardware that keeps running when the internet does not. Everything below is something we have built and run.";

export type PortfolioRef = { readonly slug: string; readonly title: string };

export type Capability = {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  /** Slugs in lib/products.ts. */
  readonly products: readonly string[];
  /** Pages under app/portfolio/, with the title each page itself uses. */
  readonly portfolio: readonly PortfolioRef[];
};

export const CAPABILITIES: readonly Capability[] = [
  {
    slug: "speech",
    title: "Speech and Nigerian languages",
    summary:
      "Speech recognition, transcription and natural voices in Yoruba and other Nigerian languages, for health, learning, live events and media.",
    products: ["nilera", "loeko", "yoruba-live-voice", "transcriber", "agora", "griotvid"],
    portfolio: [{ slug: "speech-emotion", title: "Speech Emotion Recognition" }],
  },
  {
    slug: "vision",
    title: "Computer vision",
    summary:
      "Detection and tracking on ordinary cameras: intruders on CCTV, shoppers at a shelf, faces and hands at a ballot, signs in a classroom.",
    products: ["smarteyes", "in-store-vision", "voting-kiosk"],
    portfolio: [{ slug: "sign-language-educator", title: "Sign Language Educator" }],
  },
  {
    slug: "offline",
    title: "Private and offline AI",
    summary:
      "Language models, OCR and transcription that run on your own machine, so the data never leaves the building and the work goes on without internet.",
    products: ["vasidas", "transcriber"],
    portfolio: [],
  },
  {
    slug: "prediction",
    title: "Prediction and assistants",
    summary:
      "Models that flag card fraud, forecast farm yields and match students to courses, and a counselling assistant for people facing gambling harm.",
    products: ["gamblealert"],
    portfolio: [
      { slug: "credit-card-fraud", title: "Credit Card Fraud Detection" },
      { slug: "ai-agriculture", title: "AI-Powered Agriculture Platform" },
      { slug: "utme-career-advisor", title: "UTME Career Advisor" },
    ],
  },
];

export const AI_STEPS: readonly { readonly title: string; readonly detail: string }[] = [
  { title: "Scope", detail: "One conversation to pin down the decision or task the AI must improve, and how we will measure it." },
  { title: "Prototype", detail: "A working model on a sample of your data, so you judge results, not slides." },
  { title: "Build", detail: "The production system: data pipeline, model, interface and the hardware it runs on." },
  { title: "Hand over", detail: "Your team trained to run it, with the evaluation that shows it still works." },
];

/** Where the people who want to learn this go. */
export const AI_LEARN = [
  { label: "4IR Bootcamp", href: "/bootcamp", detail: "Robotics and AI, built by hand." },
  { label: "Research and prototypes", href: "/lab", detail: "What we are working on next." },
] as const;
