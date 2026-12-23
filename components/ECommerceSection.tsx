import { ArrowRight } from "lucide-react";
import Link from "next/link";

import SectionHeader from "@/components/site/SectionHeader";

/**
 * This site is a static export with no server (see docs/deployment.md), so
 * it cannot run a catalog, a cart or a checkout itself; it links out to
 * services/video-store instead, a separate deployment that actually does.
 * NEXT_PUBLIC_VIDEO_STORE_URL is baked in at build time; until that service
 * has a real deployed URL to point at, the CTA falls back to /contact
 * rather than linking to nothing or to a placeholder.
 *
 * Laid out as an ordinary section: a hairline, the SectionHeader and its
 * one action. The store's button is secondary so the page keeps one gold
 * button per view.
 */
const VIDEO_STORE_URL = process.env.NEXT_PUBLIC_VIDEO_STORE_URL;

const ECommerceSection = () => (
  <section className="container-default" id="store">
    <div className="border-t border-[#d6d6d1] py-20 dark:border-white/10">
      <SectionHeader
        id="store-title"
        eyebrow="Video Store"
        title="Technology and ecommerce videos, sold and delivered digitally."
        intro="Pick a video, choose an edition, and pay by card or bank transfer through Paystack. Get it as an instant download or straight to your inbox."
        action={
          VIDEO_STORE_URL ? (
            <a href={VIDEO_STORE_URL} target="_blank" rel="noreferrer" className="btn-secondary">
              Browse the video store
              <ArrowRight className="h-4 w-4" />
            </a>
          ) : (
            <Link href="/contact" className="btn-secondary">
              Ask about buying a video
            </Link>
          )
        }
      />
    </div>
  </section>
);

export default ECommerceSection;
