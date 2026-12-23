import Image from "next/image";

import { PAGES, type AboutPage } from "@/lib/pages";

/**
 * The /about hero picture: a practical class in the building. A plain wide
 * photo with its caption underneath, no frame or moving border
 * (docs/design/industrial-clarity.md). The picture and its words are the
 * "photo" part of the "pages" content.
 */
export default function AboutPhoto({ photo = PAGES.about.photo }: { photo?: AboutPage["photo"] }) {
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#0e0e0e] lg:aspect-[4/5]">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-cover object-center"
        />
      </div>
      <figcaption className="mt-4 border-t border-[#d6d6d1] pt-4 dark:border-white/10">
        <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
          {photo.eyebrow}
        </span>
        <span className="mt-2 block font-display text-xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
          {photo.caption}
        </span>
      </figcaption>
    </figure>
  );
}
