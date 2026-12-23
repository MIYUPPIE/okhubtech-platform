import VideoLoop from "@/components/media/VideoLoop";
import type { Captioned } from "@/lib/media";
import type { VideoAsset } from "@/lib/media.generated";

/** The hero clip in a moving gold frame, with its caption over a scrim. */
export function HeroClip({ clip }: { clip: Captioned<VideoAsset> }) {
  return (
    <figure className="moving-border mx-auto w-full max-w-md rounded-[1.6rem] p-[1.5px] shadow-xl">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[calc(1.6rem-1.5px)] bg-black/90">
        <VideoLoop item={clip} fill />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent" aria-hidden="true" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden="true" />
          JSS1 to SS3
        </span>
        <figcaption className="absolute inset-x-4 bottom-4 text-sm text-[#fafafa]">
          A secondary class in the computer lab, block-programming an Arduino.
        </figcaption>
      </div>
    </figure>
  );
}

/** Unstaged classroom clips: portrait tiles at their own aspect ratio, each captioned over a scrim. */
export function FootageGrid({ clips }: { clips: readonly Captioned<VideoAsset>[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {clips.map((clip) => (
        <li
          key={clip.asset.id}
          className="relative overflow-hidden rounded-2xl border border-black/10 bg-black/90 shadow-sm dark:border-white/10"
        >
          <VideoLoop item={clip} />
          {clip.caption !== undefined && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
              <p className="absolute inset-x-3 bottom-3 text-xs font-semibold text-[#fafafa]">{clip.caption}</p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
