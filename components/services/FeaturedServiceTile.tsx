import Link from "next/link";
import { ArrowRight } from "lucide-react";

import GatePassFrame from "./GatePassFrame";
import { body, focusRing, rowNo, stepNo } from "./ui";

/**
 * The lead row on the services index: CCTV and access control, wider than
 * the rows below it, with its three tracks listed and the gate-pass film
 * beside it. Plain: no moving border, no type over the video.
 */
export default function FeaturedServiceTile({
  number,
  title,
  description,
  href,
  tracks,
}: {
  number: string;
  title: string;
  description: string;
  href: string;
  tracks: readonly string[];
}) {
  return (
    <div className="grid gap-x-6 gap-y-10 py-10 lg:grid-cols-12 lg:items-center">
      <Link href={href} className={`group block lg:col-span-6 ${focusRing}`}>
        <span className={rowNo} aria-hidden="true">
          {number}
        </span>
        <h3 className="mt-4 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#0e0e0e] underline-offset-[6px] group-hover:underline dark:text-white">
          {title}
        </h3>
        <p className={`mt-4 text-lg ${body}`}>{description}</p>
        <ol className="mt-8 border-b border-[#d6d6d1] dark:border-white/10">
          {tracks.map((t, i) => (
            <li
              key={t}
              className="flex items-baseline gap-4 border-t border-[#d6d6d1] py-3.5 text-base text-[#0e0e0e] dark:border-white/10 dark:text-white"
            >
              <span className={rowNo}>{stepNo(i)}</span>
              {t}
            </li>
          ))}
        </ol>
        <span className="mt-8 inline-flex items-center gap-2 text-base font-medium text-[#0e0e0e] dark:text-white">
          See {title}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
        </span>
      </Link>
      <div className="lg:col-span-6">
        <GatePassFrame label="Access control, on site" aspect="aspect-[16/10]" />
      </div>
    </div>
  );
}
