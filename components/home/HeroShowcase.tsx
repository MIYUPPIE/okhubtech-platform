import Link from "next/link";
import { ArrowUpRight, QrCode, ScanLine, DoorOpen } from "lucide-react";

import { VideoLoop } from "@/components/media/VideoLoop";
import { HERO_GATE_PASS, HERO_SIDE_CLIPS } from "@/lib/media";

/**
 * The home hero's film, in the Industrial clarity direction: real work shown
 * big and plain. No frame, no tilt, nothing floating over the footage.
 *
 * `HeroShowcase` is the right-hand column: the QR gate pass at an estate gate,
 * scan to barrier, because security installs are what most visitors come for.
 * Its three steps sit under it as a plain numbered caption.
 *
 * `HeroSideClips` is the training and robotics floor, two smaller frames the
 * page sets under the headline so both columns of the hero end level.
 *
 * All clips are muted loops that only play on screen and stay on their poster
 * for reduced motion. Static: nothing here fetches, so the home page stays a
 * plain export.
 */

const STEPS = [
  { icon: QrCode, label: "Visitor shows a QR pass" },
  { icon: ScanLine, label: "It is checked at the gate" },
  { icon: DoorOpen, label: "Through the barrier" },
] as const;

const label = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
const textLink =
  "inline-flex items-center gap-1.5 font-semibold text-[#0e0e0e] underline-offset-4 hover:underline dark:text-white";

export default function HeroShowcase() {
  return (
    <figure>
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-black/90">
        <VideoLoop item={HERO_GATE_PASS} fill />
      </div>

      <figcaption className="mt-6">
        <p className={label}>Access control, on site</p>
        <ol className="mt-3">
          {STEPS.map(({ icon: Icon, label: step }, i) => (
            <li
              key={step}
              className="grid grid-cols-[2rem_1.25rem_1fr] items-center gap-x-3 border-t border-[#d6d6d1] py-3 text-base text-black/80 dark:border-white/10 dark:text-white/80"
            >
              <span className="text-sm tabular-nums text-black/50 dark:text-white/50">{i + 1}</span>
              <Icon className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" />
              {step}
            </li>
          ))}
        </ol>
        <div className="border-t border-[#d6d6d1] pt-4 dark:border-white/10">
          <Link href="/services/cctv-surveillance" className={`${textLink} text-base`}>
            CCTV and access control <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </figcaption>
    </figure>
  );
}

export function HeroSideClips() {
  const [classClip, schoolClip] = HERO_SIDE_CLIPS;

  return (
    <div className="hidden grid-cols-2 gap-6 sm:grid">
      {[
        { clip: classClip, label: "Training", href: "/bootcamp" },
        { clip: schoolClip, label: "Schools", href: "/schools" },
      ].map(({ clip, label: name, href }) =>
        clip === undefined ? null : (
          <figure key={name}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black/90">
              <VideoLoop item={clip} fill />
            </div>
            <figcaption className="mt-3">
              <Link href={href} className={`${textLink} text-base`}>
                {name} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </figcaption>
          </figure>
        ),
      )}
    </div>
  );
}
