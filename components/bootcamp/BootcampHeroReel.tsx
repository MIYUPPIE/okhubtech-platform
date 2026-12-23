import { VideoLoop } from "@/components/media/VideoLoop";
import { BOOTCAMP_NAME } from "@/lib/bootcamp";
import { BOOTCAMP_CLIPS, HERO_LOOP, TRAINING_CLIPS, type Captioned } from "@/lib/media";
import type { VideoAsset } from "@/lib/media.generated";

/**
 * The right half of the /bootcamp hero: the cohort on film.
 *
 * The wide clip is the ultrasonic door demo, a bootcamp build working; the
 * two below it are the cardboard prototyping and the actuator class. Plain
 * clips with their captions underneath: no frames, no overlays. All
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
  return <figcaption className="mt-2 text-sm text-black/60 dark:text-white/60">{text}</figcaption>;
}

/** `name` is the cohort name from the page's content; the default is the seed's. */
export default function BootcampHeroReel({ name = BOOTCAMP_NAME }: { name?: string }) {
  const main = byId("bootcamp-ultrasonic-door-demo") ?? BOOTCAMP_CLIPS[0];
  const side = [byId("bootcamp-cardboard-prototype"), actuatorClip].filter(
    (c): c is Captioned<VideoAsset> => c !== undefined && c.asset.id !== main?.asset.id,
  );

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-5">
      {main !== undefined && (
        <figure className="col-span-2">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black/90">
            <VideoLoop item={main} fill />
          </div>
          <figcaption className="mt-2 flex flex-wrap gap-x-3 text-sm text-black/60 dark:text-white/60">
            <span className="font-semibold text-black/75 dark:text-white/75">{name}</span>
            {main.caption !== undefined && <span>{main.caption}</span>}
          </figcaption>
        </figure>
      )}

      {side.map((clip) => (
        <figure key={clip.asset.id} className="hidden sm:block">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-black/90">
            <VideoLoop item={clip} fill />
          </div>
          <Caption text={clip.caption} />
        </figure>
      ))}
    </div>
  );
}
