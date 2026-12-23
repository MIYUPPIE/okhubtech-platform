import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/sign-language-educator",
  title: "Sign Language Educator",
  description:
    "A computer vision system using YOLO and CNNs to recognise and validate signed gestures in real time, for interactive learning.",
  ogSlug: "portfolio",
  ogAlt: "Sign Language Educator: an OKHub project",
});

const features = [
  "Real-time gesture tracking using YOLOv8",
  "High-accuracy CNN classification for complex signs",
  "Interactive learning modules with instant visual feedback",
  "Optimized inference allowing deployment on edge devices"
] as const;

export default function SignLanguageEducatorPortfolioPage() {
  return (
    <CaseStudy
      slug="sign-language-educator"
      title="Sign Language Educator"
      summary="An immersive computer vision AI system that acts as an interactive sign language educator. Using YOLO object detection and Convolutional Neural Networks (CNNs), it can instantly recognize and validate signed gestures in real-time."
      image={{ src: "/media/portfolio/sign-language-educator.webp", alt: "Sign Language Educator" }}
      features={features}
      impact="Created a bridge for communication by lowering the barrier to entry for learning sign language, making educational resources much more accessible to the general public."
    />
  );
}
