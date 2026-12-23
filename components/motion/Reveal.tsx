"use client";

/**
 * Fades and lifts its children in the first time they scroll into view.
 *
 * Safe by construction: the server HTML is fully visible (initial={false}),
 * so a crawler, a reader without JavaScript or a slow hydrate never sees a
 * blank section. Only content that starts below the fold is hidden, and only
 * after hydration, so nothing on the first screen ever blinks. Reduced
 * motion: nothing moves at all.
 */

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Phase = "shown" | "waiting" | "entering";

export default function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: ReactNode;
  /** Seconds, for staggering siblings. */
  delay?: number;
  /** How far it rises, in px. */
  y?: number;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("shown");

  useEffect(() => {
    const el = ref.current;
    if (reduce || el === null || typeof IntersectionObserver === "undefined") return;
    // The observer's first report says where the element starts. On screen
    // at hydration: leave it alone. Below the fold: hide it, then bring it
    // in when it arrives.
    let first = true;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (first) {
          first = false;
          if (visible) io.disconnect();
          else setPhase("waiting");
          return;
        }
        if (visible) {
          setPhase("entering");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  const Tag = motion[as];
  return (
    <Tag
      ref={ref as never}
      className={className}
      initial={false}
      animate={phase === "waiting" ? { opacity: 0, y } : { opacity: 1, y: 0 }}
      transition={
        phase === "entering" ? { type: "spring", stiffness: 140, damping: 22, mass: 0.9, delay } : { duration: 0 }
      }
    >
      {children}
    </Tag>
  );
}
