import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/utme-career-advisor",
  title: "UTME Career Advisor",
  description:
    "An academic guidance platform matching UTME scores and subject combinations to university course requirements and personalised career paths.",
  ogSlug: "portfolio",
  ogAlt: "UTME Career Advisor: an OKHub project",
});

const features = [
  "Automated analysis of UTME scores and subject combinations",
  "LLM-generated personalized career roadmaps",
  "Interactive university requirement matching",
  "Scalable Django backend handling thousands of concurrent users"
] as const;

export default function UTMECareerAdvisorPortfolioPage() {
  return (
    <CaseStudy
      slug="utme-career-advisor"
      title="UTME Career Advisor"
      summary="A Django and LLM-based academic guidance platform designed to assist students by providing personalized, robust career paths based on their UTME scores, interests, and academic strengths."
      image={{ src: "/media/portfolio/utme-career-advisor.webp", alt: "UTME Career Advisor" }}
      features={features}
      impact="Empowered thousands of secondary school graduates to make informed decisions about their university courses, greatly reducing admission errors and misalignment of skills."
    />
  );
}
