import { VideoLoop } from "@/components/media/VideoLoop";
import { BOOTCAMP_NAME } from "@/lib/bootcamp";
import { BOOTCAMP_CLIPS, HERO_LOOP, TRAINING_CLIPS, type Captioned } from "@/lib/media";
import type { VideoAsset } from "@/lib/media.generated";

/**
 * The right half of the /bootcamp hero: the cohort on film.
 *
 * The large frame is the ultrasonic door demo, a bootcamp build working; the
 * two small frames are the cardboard prototyping and the actuator class. All
 * three are muted loops that only play on screen and stay on their poster for
 * reduced motion. Captions come from lib/media.ts, never written here.
 *
 * The flyer clip (BOOTCAMP_CLIPS[0]) is not looped here: it carries text and
 * is shown click-to-play further down the page.
 */

const byId = (id: string): Captioned<VideoAsset> | undefined => BOOTCAMP_CLIPS.find((c) => c.asset.id === id);

/** The actuator class carries its caption in TRAINING_CLIPS; HERO_LOOP is the same clip without one. */
const actuatorClip: Captioned<VideoAsset> =
  TRAINING_CLIPS.find((c) => c.asset.id === HERO_LOOP.asset.id) ?? HERO_LOOP;

function Caption({ text }: { text: string | undefined }) {
  if (text === undefined) return null;
  return (
    <figcaption className="absolute inset-x-3 bottom-3 inline-flex">
      <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur">
        {text}
      </span>
    </figcaption>
  );
}

export default function BootcampHeroReel() {
  const main = byId("bootcamp-ultrasonic-door-demo") ?? BOOTCAMP_CLIPS[0];
  const side = [byId("bootcamp-cardboard-prototype"), actuatorClip].filter(
    (c): c is Captioned<VideoAsset> => c !== undefined && c.asset.id !== main?.asset.id,
  );

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.3fr_1fr]">
      {main !== undefined && (
        <div className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl sm:row-span-2">
          <figure className="relative aspect-[4/5] overflow-hidden rounded-[calc(1.6rem-1.5px)] bg-black/90 sm:aspect-auto sm:h-full sm:min-h-[26rem]">
            <VideoLoop item={main} fill />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
            <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden="true" />
              {BOOTCAMP_NAME}
            </span>
            <Caption text={main.caption} />
          </figure>
        </div>
      )}

      {side.map((clip) => (
        <figure
          key={clip.asset.id}
          className="relative hidden min-h-[12rem] overflow-hidden rounded-[1.25rem] border border-black/10 bg-black/90 shadow-lg sm:block dark:border-white/10"
        >
          <VideoLoop item={clip} fill />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
          <Caption text={clip.caption} />
        </figure>
      ))}
    </div>
  );
}
