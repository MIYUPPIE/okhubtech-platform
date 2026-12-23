import MediaFrame from "@/components/media/MediaFrame";
import VideoLoop from "@/components/media/VideoLoop";
import { BRANDED_SHOWREEL, WORKBENCH_LOOP } from "@/lib/media";
import type { StudioContent } from "@/lib/studio";

/**
 * The branded showreel leads: it is the one clip OKHub produced as marketing,
 * it is narrated, and it covers four projects in under a minute.
 *
 * The class clips that used to sit in a flat strip beneath it now live in
 * TrainingLevelsSection, split out by school level instead of lumped
 * together - see that component for why.
 *
 * The branded reel carries burned-in captions and a voice track, so it waits
 * for a click. The workbench footage beside the heading is a plain muted
 * loop that stops when it scrolls out of view and stays on its poster for
 * reduced motion.
 */
const ShowreelSection = ({ copy }: { copy: StudioContent["showreel"] }) => (
  <section className="container-default section-shell" aria-labelledby="showreel">
    <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
      <div className="flex flex-col lg:col-span-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{copy.eyebrow}</p>
        <h2
          id="showreel"
          className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
        >
          {copy.title}
        </h2>
        <p className="mt-4 text-lg text-black/65 dark:text-white/65">{copy.intro}</p>
        <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-xl bg-black/90 lg:mt-auto">
          <VideoLoop item={WORKBENCH_LOOP} fill />
        </div>
      </div>

      <div className="lg:col-span-6">
        <MediaFrame
          item={BRANDED_SHOWREEL}
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="rounded-xl bg-black/90"
        />
      </div>
    </div>
  </section>
);

export default ShowreelSection;
