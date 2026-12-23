"use client";

import { useEffect, useRef, useState } from "react";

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
 * IntersectionObserver. No other motion: large plain numbers between
 * hairlines.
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
      <p id="impact-title" className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">
        Impact Metrics
      </p>
      <div ref={ref} className="mt-6">
        <dl className="grid grid-cols-2 border-y border-[#d6d6d1] lg:grid-cols-4 dark:border-white/10">
          {metrics.map((metric, i) => (
            <div
              key={metric.label}
              className={`flex flex-col-reverse py-8 pr-6 ${i % 2 === 1 ? "border-l border-[#d6d6d1] pl-6 dark:border-white/10" : ""} ${
                i >= 2 ? "border-t border-[#d6d6d1] lg:border-t-0 dark:border-white/10" : ""
              } ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}
            >
              <dt className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{metric.label}</dt>
              <dd className="font-display text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#0e0e0e] dark:text-white">
                {isInView ? metric.value.toLocaleString() : "--"}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-2xl text-base text-black/65 dark:text-white/65">
          Admin teams update metrics directly from the dashboard, ensuring real-time storytelling across regions.
        </p>
      </div>
    </section>
  );
};

export default ImpactSection;
