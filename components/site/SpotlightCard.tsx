"use client";

import type { ComponentPropsWithoutRef, PointerEvent } from "react";

/**
 * A card whose gold glow follows the pointer (the Aceternity card spotlight),
 * in CSS: this only moves two custom properties. Keyboard focus lights it
 * too. Renders a <div>; wrap it in a Link for a clickable card.
 */
export default function SpotlightCard({ className = "", children, ...rest }: ComponentPropsWithoutRef<"div">) {
  const track = (event: PointerEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
  };

  return (
    <div
      onPointerMove={track}
      className={`spotlight-card rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition hover:border-black/25 dark:border-white/10 dark:bg-white/5 dark:hover:border-white/30 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
