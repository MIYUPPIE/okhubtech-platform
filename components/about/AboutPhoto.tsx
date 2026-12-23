import Image from "next/image";

/**
 * The /about hero picture: a practical class in the building, in the same
 * moving-border frame as the home hero's video.
 */
export default function AboutPhoto() {
  return (
    <figure className="moving-border rounded-[1.6rem] p-[1.5px] shadow-xl">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[calc(1.6rem-1.5px)] bg-black/90 sm:aspect-[4/3] lg:aspect-[4/5]">
        <Image
          src="/media/video/students-actuator-class-poster.webp"
          alt="Students building an actuator circuit during a practical robotics class"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
          aria-hidden="true"
        />
        <figcaption className="absolute inset-x-5 bottom-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-black backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-primary" aria-hidden="true" />
            In the room
          </span>
          <span className="mt-3 block font-display text-2xl font-semibold text-white sm:text-3xl">
            Building Africa&rsquo;s Future, Today.
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
