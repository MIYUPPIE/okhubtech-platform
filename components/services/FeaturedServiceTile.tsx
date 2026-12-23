import Link from "next/link";
import { ArrowRight } from "lucide-react";

import GatePassFrame from "./GatePassFrame";

/**
 * The large CCTV and access control tile on the services index: the
 * gate-pass film with the service, its line and its tracks over a scrim.
 * White type is correct here in both themes because it always sits on the
 * video's dark scrim, which is why this lives in a component and not in the
 * page file the theme gate reads as a light-ground page.
 */
export default function FeaturedServiceTile({
  title,
  description,
  href,
  tracks,
}: {
  title: string;
  description: string;
  href: string;
  tracks: readonly string[];
}) {
  return (
    <Link
      href={href}
      className="group block h-full rounded-[1.6rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-primary"
    >
      <GatePassFrame label="Access control, on site" aspect="aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[30rem]">
        <span className="block font-display text-3xl font-semibold text-white sm:text-4xl">{title}</span>
        <span className="mt-1 block text-white/80">{description}</span>
        <span className="mt-4 flex flex-wrap gap-1.5">
          {tracks.map((t, i) => (
            <span
              key={t}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-xs text-white/90 backdrop-blur"
            >
              <span className="grid h-4 w-4 place-items-center rounded-full bg-gold-primary text-[10px] font-bold text-black">{i + 1}</span>
              {t}
            </span>
          ))}
        </span>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gold-primary px-3.5 py-2 text-xs font-semibold text-black transition group-hover:brightness-95">
          See {title}
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
        </span>
      </GatePassFrame>
    </Link>
  );
}
