import Link from "next/link";
import { ArrowRight } from "lucide-react";

import VideoLoop from "@/components/media/VideoLoop";
import PageHero from "@/components/site/PageHero";
import { HERO_LOOP, TRAINING_CLIPS, type Captioned } from "@/lib/media";
import type { VideoAsset } from "@/lib/media.generated";

const stats = [
  { value: "500+", label: "Trained" },
  { value: "120", label: "Projects" },
  { value: "10", label: "Partners" },
] as const;

/** The two side frames: computer vision and a school rover, from the level-agnostic archive. */
const SIDE_IDS = ["computer-vision-class", "school-robotics-class"] as const;
const SIDE_CLIPS: readonly Captioned<VideoAsset>[] = SIDE_IDS.map((id) => TRAINING_CLIPS.find((c) => c.asset.id === id)).filter(
  (c): c is Captioned<VideoAsset> => c !== undefined,
);

/** HERO_LOOP is the actuator class; its caption lives on the TRAINING_CLIPS copy. */
const MAIN_CAPTION = TRAINING_CLIPS.find((c) => c.asset.id === HERO_LOOP.asset.id)?.caption;

/**
 * The top of /studio: the shared page hero, with a real class on film on the
 * right. The large frame is the actuator class (the shortest master, so it
 * loops without a seam); the two small ones are the computer vision class and
 * a school rover. All muted, on-screen only, poster-only for reduced motion.
 */
const HeroSection = () => (
  <PageHero
    eyebrow="The studio: AI · Robotics · Engineering"
    title={
      <>
        We train minds and
        <br />
        <span className="text-gradient">build the machines.</span>
      </>
    }
    intro="Hands-on AI and robotics training, and the systems to go with it."
    actions={
      <>
        <Link href="/services" className="btn-primary">
          See what we do <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/contact" className="btn-secondary">
          Talk to us
        </Link>
      </>
    }
    aside={
      <div className="grid grid-cols-2 gap-3">
        <div className="moving-border col-span-2 rounded-[1.6rem] p-[1.5px] shadow-xl">
          <figure className="relative aspect-[16/10] overflow-hidden rounded-[calc(1.6rem-1.5px)] bg-black/90">
            <VideoLoop item={HERO_LOOP} fill />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
            <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden="true" />
              In class
            </span>
            {MAIN_CAPTION !== undefined && (
              <figcaption className="absolute bottom-3 left-3 text-xs font-medium text-white/90">{MAIN_CAPTION}</figcaption>
            )}
          </figure>
        </div>
        {SIDE_CLIPS.map((clip) => (
          <figure
            key={clip.asset.id}
            className="relative aspect-square overflow-hidden rounded-[1.25rem] border border-black/10 bg-black/90 shadow-lg dark:border-white/10"
          >
            <VideoLoop item={clip} fill />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
            {clip.caption !== undefined && (
              <figcaption className="absolute bottom-2.5 left-3 text-xs font-medium text-white/90">{clip.caption}</figcaption>
            )}
          </figure>
        ))}
      </div>
    }
  >
    <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-black/10 pt-7 dark:border-white/10">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dt className="sr-only">{stat.label}</dt>
          <dd>
            <span className="block font-display text-3xl font-semibold text-black dark:text-white">{stat.value}</span>
            <span className="mt-1 block text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
              {stat.label}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  </PageHero>
);

export default HeroSection;
