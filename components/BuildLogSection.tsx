import Image from "next/image";

import SectionHeader from "@/components/site/SectionHeader";
import { ASSISTANT_PROOF, BUILD_LOG } from "@/lib/media";
import type { StudioContent } from "@/lib/studio";

/**
 * Photographs instead of adjectives.
 *
 * Every frame here is a real build from the workshop, so the section carries
 * roughly thirty words. The two assistant shots lead, large, because they
 * show a thing working rather than a thing existing; the rest of the log
 * sits under them as plain squares.
 */
const BuildLogSection = ({ copy }: { copy: StudioContent["buildLog"] }) => (
  <section className="container-default section-shell" aria-labelledby="build-log">
    <SectionHeader
      id="build-log"
      eyebrow={copy.eyebrow}
      title={copy.title}
      intro={copy.intro}
    />

    <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {ASSISTANT_PROOF.map((item) => (
        <figure key={item.asset.id} className="col-span-2">
          <div className="relative overflow-hidden rounded-xl bg-black/90" style={{ aspectRatio: "4 / 3" }}>
            <Image src={item.asset.src} alt={item.alt} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <figcaption className="mt-3 text-base font-medium text-[#0e0e0e] dark:text-white">{item.caption}</figcaption>
        </figure>
      ))}

      {BUILD_LOG.map((item) => (
        <figure key={item.asset.id} className="relative overflow-hidden rounded-xl bg-black/90" style={{ aspectRatio: "1 / 1" }}>
          <Image
            src={item.asset.thumb ?? item.asset.src}
            alt={item.alt}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            loading="lazy"
            className="object-cover"
          />
        </figure>
      ))}
    </div>
  </section>
);

export default BuildLogSection;
