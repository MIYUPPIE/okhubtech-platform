import Link from "next/link";
import { ArrowRight, Youtube } from "lucide-react";

import BootcampProjectLinks from "@/components/bootcamp/BootcampProjectLinks";
import { BOOTCAMP_NAME, YOUTUBE_CHANNEL } from "@/lib/bootcamp";
import type { Loaded } from "@/lib/content/types";

/**
 * The current cohort, on /studio.
 *
 * Deliberately a list and not an essay: one link per build, two buttons. The
 * detail lives on /bootcamp. The page passes the build-time projects from
 * getContent("bootcamp-projects"); the list keeps itself in step with the
 * admin panel once on screen.
 */
const BootcampSection = ({ initial }: { initial: Loaded<"bootcamp-projects"> }) => (
  <section className="container-default section-shell" aria-labelledby="bootcamp-teaser">
    <div className="moving-border rounded-[2rem] p-[1.5px]">
      <div className="relative overflow-hidden rounded-[calc(2rem-1.5px)] bg-[#f4f1e8] p-8 sm:p-10 dark:bg-[#090909]">
        <div className="spotlight-glow" aria-hidden="true" />
        <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
                <span className="h-2 w-2 rounded-full bg-gold-primary" aria-hidden="true" />
                Running now
              </p>
              <h2 id="bootcamp-teaser" className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white">
                {BOOTCAMP_NAME}
              </h2>
              <p className="mt-3 max-w-md text-black/70 dark:text-white/70">
                Six builds this cohort. Each one works by the end.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/bootcamp" className="btn-primary">
                See the builds <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
                <Youtube className="h-4 w-4" /> YouTube
              </a>
            </div>
          </div>

          <div className="mt-10">
            <BootcampProjectLinks initial={initial} />
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default BootcampSection;
