import type { Metadata } from "next";

import CaseStudy from "@/components/portfolio/CaseStudy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/portfolio/ecommerce-transformation",
  title: "E-Commerce Transformation",
  description:
    "A modern e-commerce platform for local businesses, with integrated payments and automated logistics tracking.",
  ogSlug: "portfolio",
  ogAlt: "E-Commerce Transformation: an OKHub project",
});

const features = [
  "Custom storefronts for local vendors",
  "Secure payment gateway integration",
  "Automated logistics and delivery tracking",
  "Analytics dashboard for business owners"
] as const;

export default function EcommerceTransformationPortfolioPage() {
  return (
    <CaseStudy
      slug="ecommerce-transformation"
      title="E-Commerce Transformation"
      summary="This project delivers a modern e-commerce platform with integrated payment and logistics for local businesses, enabling seamless online transactions and efficient order fulfillment."
      image={{ src: "/media/portfolio/ecommerce.webp", alt: "E-Commerce Transformation" }}
      features={features}
      impact="The platform has empowered small businesses to reach new customers and streamline operations, driving growth in the local digital economy."
    />
  );
}
