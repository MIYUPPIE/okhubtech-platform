import Image from "next/image";

import SectionHeader from "@/components/site/SectionHeader";
import { ASSISTANT_PROOF, BUILD_LOG } from "@/lib/media";

/**
 * Photographs instead of adjectives.
 *
 * Every frame here is a real build from the workshop, so the section carries
 * roughly thirty words. The two assistant shots lead, large, because they
 * show a thing working rather than a thing existing; the rest of the log
 * sits under them as a bento of squares.
 */
const BuildLogSection = () => (
  <section className="container-default section-shell" aria-labelledby="build-log">
    <SectionHeader
      id="build-log"
      eyebrow="Build log"
      title="What leaves the bench."
      intro="Offline AI assistants, sensor rigs, and rovers, built and tested in house."
    />

    <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {ASSISTANT_PROOF.map((item, i) => (
        <figure
          key={item.asset.id}
          className={`group relative col-span-2 overflow-hidden rounded-3xl shadow-lg ${
            i === 0 ? "moving-border p-[1.5px]" : "border border-black/10 dark:border-white/10"
          }`}
          style={{ aspectRatio: "4 / 3" }}
        >
          <div className="relative h-full w-full overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-black/90">
            <Image
              src={item.asset.src}
              alt={item.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </div>
          <figcaption className="absolute inset-x-[1.5px] bottom-[1.5px] rounded-b-[calc(1.5rem-1.5px)] bg-gradient-to-t from-black/90 via-black/40 to-transparent p-5 text-base font-medium text-white">
            {item.caption}
          </figcaption>
        </figure>
      ))}

      {BUILD_LOG.map((item) => (
        <figure
          key={item.asset.id}
          className="group relative overflow-hidden rounded-2xl border border-black/10 bg-black/90 dark:border-white/10"
          style={{ aspectRatio: "1 / 1" }}
        >
          <Image
            src={item.asset.thumb ?? item.asset.src}
            alt={item.alt}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            loading="lazy"
            className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent transition group-hover:ring-[#f7b801]/60"
            aria-hidden
          />
        </figure>
      ))}
    </div>
  </section>
);

export default BuildLogSection;
