import VideoLoop from "@/components/media/VideoLoop";
import type { Captioned } from "@/lib/media";
import type { VideoAsset } from "@/lib/media.generated";

/** The hero clip, plain and square-edged to the card radius, with its caption over a dark scrim. */
export function HeroClip({ clip }: { clip: Captioned<VideoAsset> }) {
  return (
    <figure className="mx-auto w-full max-w-md">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-black/90">
        <VideoLoop item={clip} fill />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent" aria-hidden="true" />
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0e0e0e]">
          JSS1 to SS3
        </span>
        <figcaption className="absolute inset-x-4 bottom-4 text-base text-[#fafafa]">
          A secondary class in the computer lab, block-programming an Arduino.
        </figcaption>
      </div>
    </figure>
  );
}

/** Unstaged classroom clips: portrait tiles at their own aspect ratio, each captioned over a scrim. */
export function FootageGrid({ clips }: { clips: readonly Captioned<VideoAsset>[] }) {
  return (
    <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
      {clips.map((clip) => (
        <li key={clip.asset.id} className="relative overflow-hidden rounded-xl bg-black/90">
          <VideoLoop item={clip} />
          {clip.caption !== undefined && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
              <p className="absolute inset-x-4 bottom-4 text-sm font-semibold text-[#fafafa]">{clip.caption}</p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
