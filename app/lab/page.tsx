import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import LabView from "@/components/lab/LabView";
import CtaPanel from "@/components/site/CtaPanel";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/lab",
  title: "Lab",
  description:
    "OKHub's research, prototypes, tools and teaching material: accessible communication research, fab scheduling, camera prototypes, and the tools behind our work.",
  ogSlug: "lab",
  ogAlt: "OKHub Lab: research, prototypes and tools",
});

/**
 * /lab: OKHub's own research, prototypes, tools and teaching material.
 *
 * Items come from the content API (editable in the admin panel), checked at
 * build time by the same gate as lib/lab.ts, with lib/lab.ts as the fallback.
 * LabView renders the build-time copy into the HTML and keeps it in step with
 * the admin once on screen. scripts/verify-lab.mjs guards the data.
 */
export default function LabPage() {
  const lab = getContent("lab");

  return (
    <div className="pb-8">
      <LabView initial={lab} />

      <CtaPanel
        title="Working on something close to one of these?"
        body="We take on research partnerships and pilot builds. The finished work is on the products page."
        actions={
          <>
            <Link href="/contact" className="btn-primary">
              Talk to us <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/products" className="btn-secondary">
              See the products
            </Link>
          </>
        }
      />
    </div>
  );
}
