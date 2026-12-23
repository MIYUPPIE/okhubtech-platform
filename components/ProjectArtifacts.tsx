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
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">Build files</p>
          <h2
            id="build-files"
            className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white"
          >
            {heading}
          </h2>
        </div>
        {note !== undefined && (
          <p className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-xs text-black/60 dark:border-white/10 dark:text-white/60">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" /> {note}
          </p>
        )}
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.asset.id}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              className="group block w-full overflow-hidden rounded-3xl border border-black/10 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-black/30 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold-primary)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/15 dark:hover:border-white/40"
              aria-label={`Enlarge: ${item.caption ?? item.alt}`}
            >
              <div className="relative bg-white" style={{ aspectRatio: "4 / 3" }}>
                <Image
                  src={item.asset.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  loading="lazy"
                  className="object-contain p-3"
                />
                <span
                  className="absolute right-3 top-3 rounded-full bg-black/70 p-1.5 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden
                >
                  <ZoomIn className="h-4 w-4 text-white" />
                </span>
              </div>
              <p className="border-t border-black/10 px-5 py-4 text-sm text-black/75 dark:border-white/10 dark:bg-[#0b0b0b] dark:text-white/75">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 rounded-full border border-white/25 p-2 text-white transition hover:border-white/60"
          >
            <X className="h-5 w-5" />
          </button>
          <figure
            onClick={(event) => event.stopPropagation()}
            className="max-h-full w-full max-w-5xl overflow-auto rounded-3xl bg-white shadow-2xl"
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
            <figcaption className="border-t border-black/10 px-5 py-4 text-sm text-black/80">
              {active.caption ?? active.alt}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}

export default ProjectArtifacts;
