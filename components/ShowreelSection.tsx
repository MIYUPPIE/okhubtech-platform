import MediaFrame from "@/components/media/MediaFrame";
import VideoLoop from "@/components/media/VideoLoop";
import { BRANDED_SHOWREEL, WORKBENCH_LOOP } from "@/lib/media";

/**
 * The branded showreel leads: it is the one clip OKHub produced as marketing,
 * it is narrated, and it covers four projects in under a minute.
 *
 * The class clips that used to sit in a flat strip beneath it now live in
 * TrainingLevelsSection, split out by school level instead of lumped
 * together - see that component for why.
 *
 * The branded reel carries burned-in captions and a voice track, so it waits
 * for a click, inside a moving gold border. Only the workbench footage behind
 * the heading moves, and it stops when it scrolls out of view.
 */
const ShowreelSection = () => (
  <section className="section-shell" aria-labelledby="showreel">
    <div className="container-default">
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div className="relative min-h-[22rem] overflow-hidden rounded-[2rem] border border-black/10 bg-black/90 dark:border-white/10">
          <VideoLoop item={WORKBENCH_LOOP} fill />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/90 via-black/60 to-black/30" aria-hidden />
          <div className="hero-grid absolute inset-0 opacity-30" aria-hidden />
          <div className="relative flex h-full flex-col justify-end px-6 py-12 sm:px-10">
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/60">
              <span className="h-2 w-2 rounded-full bg-gold-primary" aria-hidden />
              In the classroom
            </p>
            <h2 id="showreel" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl">
              Taught with hardware in hand.
            </h2>
            <p className="mt-4 max-w-sm text-white/70">Sound on for the showreel.</p>
          </div>
        </div>

        <div className="moving-border rounded-[2rem] p-[1.5px] shadow-xl">
          <MediaFrame
            item={BRANDED_SHOWREEL}
            priority
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="h-full rounded-[calc(2rem-1.5px)] bg-black/90"
          />
        </div>
      </div>
    </div>
  </section>
);

export default ShowreelSection;
