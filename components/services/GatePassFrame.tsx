import type { ReactNode } from "react";

import { VideoLoop } from "@/components/media/VideoLoop";
import { HERO_GATE_PASS } from "@/lib/media";

/**
 * The QR gate-pass film (real access control work at an estate gate) in a
 * moving gold border, as on the home hero. Used beside the CCTV hero and as
 * the CCTV tile on the services index.
 *
 * VideoLoop plays only on screen and holds its poster for reduced motion.
 * The dark ground sits directly behind the video, which is the one place the
 * theme rules allow it.
 */
export default function GatePassFrame({
  label,
  aspect = "aspect-[4/5]",
  children,
}: {
  label: string;
  aspect?: string;
  children?: ReactNode;
}) {
  return (
    <figure className="moving-border h-full rounded-[1.6rem] p-[1.5px] shadow-xl">
      <div className={`relative h-full overflow-hidden rounded-[calc(1.6rem-1.5px)] bg-black/90 ${aspect}`}>
        <VideoLoop item={HERO_GATE_PASS} fill />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
          aria-hidden="true"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden="true" />
          {label}
        </span>
        {children !== undefined && <figcaption className="absolute inset-x-4 bottom-4">{children}</figcaption>}
      </div>
    </figure>
  );
}
