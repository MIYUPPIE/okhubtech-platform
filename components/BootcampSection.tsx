import Link from "next/link";
import { ArrowRight, Youtube } from "lucide-react";

import BootcampProjectLinks from "@/components/bootcamp/BootcampProjectLinks";
import { YOUTUBE_CHANNEL } from "@/lib/bootcamp";
import type { Loaded } from "@/lib/content/types";
import type { StudioContent } from "@/lib/studio";

/**
 * The current cohort, on /studio.
 *
 * Deliberately a list and not an essay: one link per build, two buttons. The
 * detail lives on /bootcamp. The page passes the build-time projects from
 * getContent("bootcamp-projects"); the list keeps itself in step with the
 * admin panel once on screen.
 */
const BootcampSection = ({
  initial,
  name,
  copy,
}: {
  initial: Loaded<"bootcamp-projects">;
  /** The cohort's name, from the "bootcamp" document. */
  name: string;
  copy: StudioContent["bootcamp"];
}) => (
  <section className="container-default section-shell" aria-labelledby="bootcamp-teaser">
    <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.status}</p>
        <h2
          id="bootcamp-teaser"
          className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
        >
          {name}
        </h2>
        <p className="mt-4 text-lg text-black/65 dark:text-white/65">{copy.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/bootcamp" className="btn-primary">
            {copy.buildsLabel} <ArrowRight className="h-4 w-4" />
          </Link>
          <a href={YOUTUBE_CHANNEL} target="_blank" rel="noreferrer" className="btn-secondary">
            <Youtube className="h-4 w-4" /> {copy.youtubeLabel}
          </a>
        </div>
      </div>

      <div className="lg:col-span-8">
        <BootcampProjectLinks initial={initial} />
      </div>
    </div>
  </section>
);

export default BootcampSection;
