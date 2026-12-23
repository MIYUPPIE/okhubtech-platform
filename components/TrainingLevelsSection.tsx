import MediaFrame from "@/components/media/MediaFrame";
import SectionHeader from "@/components/site/SectionHeader";
import {
  BOOTCAMP_CLIPS,
  PRIMARY_CLIPS,
  SECONDARY_CLIPS,
  TRAINING_CLIPS,
} from "@/lib/media";
import type { Captioned } from "@/lib/media";
import type { VideoAsset } from "@/lib/media.generated";

type Level = {
  readonly id: string;
  readonly heading: string;
  readonly title: string;
  readonly blurb: string;
  readonly clips: readonly Captioned<VideoAsset>[];
  /** Most of these clips are vertical phone footage; the classroom archive is not. */
  readonly aspect: string;
};

const LEVELS: readonly Level[] = [
  {
    id: "primary",
    heading: "Primary",
    title: "Building the first robot.",
    blurb: "Motors, wheels and a chassis kit, assembled by hand.",
    clips: PRIMARY_CLIPS,
    aspect: "3 / 4",
  },
  {
    id: "secondary",
    heading: "Secondary",
    title: "Block code driving real hardware.",
    blurb: "From the editor to a breadboard that actually lights up.",
    clips: SECONDARY_CLIPS,
    aspect: "3 / 4",
  },
  {
    id: "bootcamp",
    heading: "Bootcamp",
    title: "The 4IR cohort's own builds.",
    blurb: "What the free 3-Saturday programme turns into by week three.",
    clips: BOOTCAMP_CLIPS,
    aspect: "3 / 4",
  },
  {
    id: "training",
    heading: "Training",
    title: "The wider archive.",
    blurb: "Vision, actuators and the case for teaching any of this at all.",
    clips: TRAINING_CLIPS,
    aspect: "4 / 3",
  },
];

/**
 * Every classroom clip OKHub has, split by who is on camera rather than
 * poured into one undifferentiated strip.
 *
 * lib/media.ts only puts a clip in Primary or Secondary when the shot itself
 * says so (a uniform, a caption on the export); anything level-agnostic
 * lands in Training. Bootcamp is the one section that is not a school level
 * at all - it is the 4IR cohort programme, flyer and independent builds
 * included.
 *
 * Poster-first, like the rest of the showreel: nothing here autoplays. Every
 * clip of every level is in the HTML (scripts/verify-studio.mjs checks each
 * id), so the levels are anchored panels with a jump row, not tabs.
 */
const TrainingLevelsSection = () => (
  <section className="container-default section-shell" aria-labelledby="levels">
    <SectionHeader
      id="levels"
      eyebrow="The floor, by level"
      title="Who's in the footage."
      intro="Primary and secondary classes, the 4IR bootcamp cohort, and the wider training archive underneath."
      action={
        <nav aria-label="Levels" className="flex flex-wrap gap-2">
          {LEVELS.map((level) => (
            <a
              key={level.id}
              href={`#level-${level.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-sm text-black/75 shadow-sm transition hover:border-black/30 dark:border-white/10 dark:bg-white/5 dark:text-white/75 dark:hover:border-white/30"
            >
              {level.heading}
              <span className="text-black/40 dark:text-white/40">{level.clips.length}</span>
            </a>
          ))}
        </nav>
      }
    />

    <div className="mt-10 space-y-6">
      {LEVELS.map((level, index) => (
        <article
          key={level.id}
          id={`level-${level.id}`}
          className="scroll-mt-24 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-white/5"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold-primary font-display text-sm font-semibold tabular-nums text-black">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">{level.heading}</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-black sm:text-2xl dark:text-white">
                  {level.title}
                </h3>
              </div>
            </div>
            <p className="max-w-xs text-sm text-black/60 dark:text-white/60">{level.blurb}</p>
          </div>

          <div className={`mt-6 grid gap-3 ${level.aspect === "4 / 3" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"}`}>
            {level.clips.map((item) => (
              <MediaFrame
                key={item.asset.id}
                item={item}
                aspect={level.aspect}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="rounded-2xl border border-black/10 bg-black/90 transition hover:border-black/30 dark:border-white/10 dark:hover:border-white/30"
              />
            ))}
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default TrainingLevelsSection;
