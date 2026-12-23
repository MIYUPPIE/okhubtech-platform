import { VideoLoop } from "@/components/media/VideoLoop";
import { HERO_GATE_PASS } from "@/lib/media";

/**
 * The QR gate-pass film (real access control work at an estate gate), shown
 * plain: square-ish corners, no frame, one small label. Used beside the CCTV
 * hero and in the CCTV row on the services index.
 *
 * VideoLoop plays only on screen and holds its poster for reduced motion.
 * The dark ground sits directly behind the video, which is the one place the
 * theme rules allow it.
 */
export default function GatePassFrame({ label, aspect = "aspect-[4/5]" }: { label: string; aspect?: string }) {
  return (
    <figure className={`relative h-full overflow-hidden rounded-xl bg-black ${aspect}`}>
      <VideoLoop item={HERO_GATE_PASS} fill />
      <figcaption className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
        {label}
      </figcaption>
    </figure>
  );
}
