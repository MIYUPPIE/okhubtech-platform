import type { ReactNode } from "react";

/** Eyebrow, h2 and an optional line of intro, the same on every page. */
export default function SectionHeader({
  id,
  eyebrow,
  title,
  intro,
  action,
}: {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-3xl">
        {eyebrow !== undefined && (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{eyebrow}</p>
        )}
        <h2
          id={id}
          className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0e0e0e] dark:text-white"
        >
          {title}
        </h2>
        {intro !== undefined && <p className="mt-4 text-lg text-black/65 dark:text-white/65">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
