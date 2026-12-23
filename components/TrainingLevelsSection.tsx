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
 * id), so the levels are anchored numbered rows with a jump row, not tabs.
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
              className="inline-flex items-center gap-2 rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/75 transition hover:border-[#0e0e0e] motion-reduce:transition-none dark:border-white/10 dark:text-white/75 dark:hover:border-white/50"
            >
              {level.heading}
              <span className="tabular-nums text-black/45 dark:text-white/45">{level.clips.length}</span>
            </a>
          ))}
        </nav>
      }
    />

    <div className="mt-12 border-b border-[#d6d6d1] dark:border-white/10">
      {LEVELS.map((level, index) => (
        <article
          key={level.id}
          id={`level-${level.id}`}
          className="scroll-mt-24 border-t border-[#d6d6d1] py-10 dark:border-white/10"
        >
          <div className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 gap-y-3 sm:grid-cols-[4rem_1fr_auto]">
            <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{level.heading}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white">
                {level.title}
              </h3>
            </div>
            <p className="col-start-2 max-w-sm text-base text-black/65 sm:col-start-3 dark:text-white/65">{level.blurb}</p>
          </div>

          <div
            className={`mt-8 grid gap-4 sm:ml-[5.5rem] ${level.aspect === "4 / 3" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"}`}
          >
            {level.clips.map((item) => (
              <MediaFrame
                key={item.asset.id}
                item={item}
                aspect={level.aspect}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="rounded-xl bg-black/90"
              />
            ))}
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default TrainingLevelsSection;
