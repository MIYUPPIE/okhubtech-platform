import Image from "next/image";

/**
 * The /about hero picture: a practical class in the building. A plain wide
 * photo with its caption underneath, no frame or moving border
 * (docs/design/industrial-clarity.md).
 */
export default function AboutPhoto() {
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#0e0e0e] lg:aspect-[4/5]">
        <Image
          src="/media/video/students-actuator-class-poster.webp"
          alt="Students building an actuator circuit during a practical robotics class"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-cover object-center"
        />
      </div>
      <figcaption className="mt-4 border-t border-[#d6d6d1] pt-4 dark:border-white/10">
        <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
          In the room
        </span>
        <span className="mt-2 block font-display text-xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
          Building Africa&rsquo;s Future, Today.
        </span>
      </figcaption>
    </figure>
  );
}
