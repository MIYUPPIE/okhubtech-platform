import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/credit-card-fraud",
  title: "Credit Card Fraud Detection",
  description:
    "A fraud-detection pipeline using ANN and LSTM sequence modelling to flag fraudulent card transactions from spending behaviour.",
  ogSlug: "portfolio",
  ogAlt: "Credit Card Fraud Detection: an OKHub project",
});

const features = [
  "Millisecond latency transaction analysis pipeline",
  "LSTM sequence modeling to understand user spending behaviors",
  "Adaptive ANN catching previously unseen fraud patterns",
  "Integration-ready REST APIs for banking systems"
] as const;

export default function CreditCardFraudPortfolioPage() {
  return (
    <CaseStudy
      slug="credit-card-fraud"
      title="Credit Card Fraud Detection"
      summary="A high-performance financial risk management platform leveraging Artificial Neural Networks (ANN) and Long Short-Term Memory (LSTM) networks to identify and block fraudulent credit card transactions in milliseconds."
      image={{ src: "/media/portfolio/credit-card-fraud.webp", alt: "Credit Card Fraud Detection" }}
      features={features}
      impact="Protected millions in digital assets by preventing unauthorized transactions with a 99.8% accuracy rate and incredibly low false-positive occurrences."
    />
  );
}
