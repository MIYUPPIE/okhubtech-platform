"use client";

import { useEffect, useRef, useState } from "react";

import SpotlightCard from "@/components/site/SpotlightCard";

type ImpactMetric = {
  label: string;
  value: number;
};

const fallbackMetrics: ImpactMetric[] = [
  { label: "Solutions deployed", value: 84 },
  { label: "Institutions served", value: 136 },
  { label: "Communities impacted", value: 420 },
  { label: "Jobs enabled", value: 5200 },
];

/**
 * The impact strip on /studio.
 *
 * Values show once the strip is on screen (as before), and load from
 * /api/impact when that exists. No animation library: the reveal is a plain
 * IntersectionObserver, and the only motion is the cards' hover glow, which
 * stops for prefers-reduced-motion in app/globals.css.
 */
const ImpactSection = () => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [metrics, setMetrics] = useState<ImpactMetric[]>(fallbackMetrics);

  useEffect(() => {
    const el = ref.current;
    if (el === null) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadMetrics() {
      try {
        const response = await fetch("/api/impact", { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Failed to load impact metrics");
        }
        const data = (await response.json()) as { metrics: ImpactMetric[] };
        if (!cancelled && Array.isArray(data.metrics) && data.metrics.length > 0) {
          setMetrics(data.metrics);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        console.error("Impact metrics fetch failed", error);
      }
    }

    loadMetrics();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return (
    <section className="container-default section-shell" id="impact" aria-labelledby="impact-title">
      <p id="impact-title" className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
        Impact Metrics
      </p>
      <div ref={ref} className="mt-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => (
            <SpotlightCard key={metric.label} className="text-center">
              <p className="font-display text-4xl font-semibold tabular-nums text-gold-ink">
                {isInView ? metric.value.toLocaleString() : "--"}
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.18em] text-black/60 dark:text-white/60">{metric.label}</p>
            </SpotlightCard>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-black/65 dark:text-white/65">
          Admin teams update metrics directly from the dashboard, ensuring real-time storytelling across regions.
        </p>
      </div>
    </section>
  );
};

export default ImpactSection;
