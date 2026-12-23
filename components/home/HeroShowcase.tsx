import Link from "next/link";
import { ArrowUpRight, QrCode, ScanLine, DoorOpen } from "lucide-react";

import { VideoLoop } from "@/components/media/VideoLoop";
import { HERO_GATE_PASS, HERO_SIDE_CLIPS } from "@/lib/media";

/**
 * The right half of the home hero: real work on film.
 *
 * The large frame is the QR gate pass at an estate gate, scan to barrier,
 * because security installs are what most visitors come for. The two small
 * frames are the training and robotics floor. All three are muted loops that
 * only play on screen and stay on their poster for reduced motion.
 *
 * Static: nothing here fetches, so the home page stays a plain export.
 */

const STEPS = [
  { icon: QrCode, label: "Visitor shows a QR pass" },
  { icon: ScanLine, label: "It is checked at the gate" },
  { icon: DoorOpen, label: "Through the barrier" },
] as const;

export default function HeroShowcase() {
  const [classClip, schoolClip] = HERO_SIDE_CLIPS;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.45fr_1fr]">
      <figure className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl sm:row-span-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[calc(1.6rem-1.5px)] bg-black/90 sm:aspect-[540/816]">
          <VideoLoop item={HERO_GATE_PASS} fill />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 via-black/40 to-transparent" aria-hidden="true" />

          <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden="true" />
            Access control, on site
          </span>

          <figcaption className="absolute inset-x-3 bottom-3 space-y-3">
            <ol className="flex flex-wrap gap-1.5">
              {STEPS.map(({ icon: Icon, label }, i) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur"
                >
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-gold-primary text-[10px] font-bold text-black">{i + 1}</span>
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ol>
            <Link
              href="/services/cctv-surveillance"
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-gold-primary px-3.5 py-2 text-xs font-semibold text-black transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              CCTV and access control <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </figcaption>
        </div>
      </figure>

      {[
        { clip: classClip, label: "Training", href: "/bootcamp" },
        { clip: schoolClip, label: "Schools", href: "/schools" },
      ].map(({ clip, label, href }) =>
        clip === undefined ? null : (
          <figure
            key={label}
            className="relative hidden overflow-hidden rounded-[1.25rem] border border-black/10 bg-black/90 shadow-lg sm:block dark:border-white/10"
          >
            <VideoLoop item={clip} fill />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
            <figcaption className="absolute inset-x-3 bottom-3">
              <Link
                href={href}
                className="inline-flex items-center gap-1 text-xs font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </figcaption>
          </figure>
        ),
      )}
    </div>
  );
}
