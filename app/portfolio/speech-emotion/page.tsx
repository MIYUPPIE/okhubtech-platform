import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/speech-emotion",
  title: "Speech Emotion Recognition",
  description:
    "A GRU-based audio model that extracts emotional signal from speech for behavioural analytics at scale.",
  ogSlug: "portfolio",
  ogAlt: "Speech Emotion Recognition: an OKHub project",
});

const features = [
  "Raw audio waveform processing and feature extraction",
  "GRU-based temporal sequence modeling for shifting emotions",
  "Multilingual tone and sentiment detection capabilities",
  "Scalable architecture for processing bulk customer service calls"
] as const;

export default function SpeechEmotionPortfolioPage() {
  return (
    <CaseStudy
      slug="speech-emotion"
      title="Speech Emotion Recognition"
      summary="An advanced NLP and Audio analysis AI utilizing Gated Recurrent Units (GRU). It extracts complex human emotional insights directly from speech nuances, providing deep behavioral analytics."
      image={{ src: "/media/portfolio/speech-emotion.webp", alt: "Speech Emotion Recognition" }}
      features={features}
      impact="Revolutionized customer service quality assurance by automatically flagging calls with high frustration or anger, allowing immediate intervention and de-escalation by human managers."
    />
  );
}
