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
 * right, as plain clips with captions underneath. The wide clip is the
 * actuator class (the shortest master, so it loops without a seam); the two
 * small ones are the computer vision class and
 * a school rover. All muted, on-screen only, poster-only for reduced motion.
 */
const HeroSection = () => (
  <PageHero
    eyebrow="The studio: AI · Robotics · Engineering"
    title={
      <>
        We train minds and
        <br />
        build the machines.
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
      <div className="grid grid-cols-2 gap-x-4 gap-y-5">
        <figure className="col-span-2">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black/90">
            <VideoLoop item={HERO_LOOP} fill />
          </div>
          <figcaption className="mt-2 flex flex-wrap gap-x-3 text-sm text-black/60 dark:text-white/60">
            <span className="font-semibold text-black/75 dark:text-white/75">In class</span>
            {MAIN_CAPTION !== undefined && <span>{MAIN_CAPTION}</span>}
          </figcaption>
        </figure>
        {SIDE_CLIPS.map((clip) => (
          <figure key={clip.asset.id}>
            <div className="relative aspect-square overflow-hidden rounded-xl bg-black/90">
              <VideoLoop item={clip} fill />
            </div>
            {clip.caption !== undefined && (
              <figcaption className="mt-2 text-sm text-black/60 dark:text-white/60">{clip.caption}</figcaption>
            )}
          </figure>
        ))}
      </div>
    }
  >
    <dl className="mt-12 grid max-w-xl grid-cols-3 border-t border-[#d6d6d1] dark:border-white/10">
      {stats.map((stat, i) => (
        <div key={stat.label} className={`pt-6 ${i > 0 ? "border-l border-[#d6d6d1] pl-6 dark:border-white/10" : "pr-6"}`}>
          <dt className="sr-only">{stat.label}</dt>
          <dd>
            <span className="block font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#0e0e0e] dark:text-white">
              {stat.value}
            </span>
            <span className="mt-3 block text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
              {stat.label}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  </PageHero>
);

export default HeroSection;
