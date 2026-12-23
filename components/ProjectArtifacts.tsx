"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { X, ZoomIn } from "lucide-react";

import { aspectRatio, type Captioned } from "@/lib/media";
import type { ImageAsset } from "@/lib/media.generated";

type ProjectArtifactsProps = {
  readonly heading: string;
  readonly items: readonly Captioned<ImageAsset>[];
  readonly note?: string;
};

/**
 * Schematics, flowcharts and CAD from a project's build files.
 *
 * Two constraints drive the design:
 *
 *  - These are line drawings on white. They are `object-contain` on a white
 *    card, never `object-cover`, because cropping a circuit diagram destroys
 *    it, and they keep a white ground in both themes so the strokes stay black.
 *  - A schematic at grid size is unreadable, so every tile opens full size.
 *
 * Styled to docs/design/industrial-clarity.md: plain tiles on hairlines,
 * rounded-lg, no shadows or hover lift.
 */
export function ProjectArtifacts({ heading, items, note }: ProjectArtifactsProps) {
  const [open, setOpen] = useState<number | null>(null);
  const active = open === null ? null : items[open] ?? null;

  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    // Stop the page scrolling behind the overlay.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [active, close]);

  return (
    <section aria-labelledby="build-files">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Build files</p>
          <h2
            id="build-files"
            className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
          >
            {heading}
          </h2>
        </div>
        {note !== undefined && (
          <p className="inline-flex items-center gap-2 text-base text-black/65 dark:text-white/65">
            <ZoomIn className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" /> {note}
          </p>
        )}
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.asset.id}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              className="group block w-full overflow-hidden rounded-lg border border-[#d6d6d1] bg-white text-left transition-colors hover:border-[#0e0e0e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:border-white/10 dark:hover:border-white/50 dark:focus-visible:outline-white"
              aria-label={`Enlarge: ${item.caption ?? item.alt}`}
            >
              <div className="relative bg-white" style={{ aspectRatio: "4 / 3" }}>
                <Image
                  src={item.asset.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  loading="lazy"
                  className="object-contain p-4"
                />
                <span
                  className="absolute right-3 top-3 rounded-full bg-black/70 p-1.5 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden
                >
                  <ZoomIn className="h-4 w-4 text-white" />
                </span>
              </div>
              <p className="border-t border-[#d6d6d1] px-5 py-4 text-base text-black/75 dark:border-white/10 dark:bg-[#141414] dark:text-white/75">
                {item.caption ?? item.alt}
              </p>
            </button>
          </li>
        ))}
      </ul>

      {active !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.alt}
          onClick={close}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white transition-colors hover:border-white/60"
          >
            <X className="h-5 w-5" />
          </button>
          <figure
            onClick={(event) => event.stopPropagation()}
            className="max-h-full w-full max-w-5xl overflow-auto rounded-xl bg-white"
          >
            <div className="relative w-full" style={{ aspectRatio: aspectRatio(active.asset) }}>
              <Image
                src={active.asset.src}
                alt={active.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <figcaption className="border-t border-[#d6d6d1] px-5 py-4 text-base text-black/80">
              {active.caption ?? active.alt}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}

export default ProjectArtifacts;
