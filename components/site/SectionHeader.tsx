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
      <div className="max-w-2xl">
        {eyebrow !== undefined && (
          <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">{eyebrow}</p>
        )}
        <h2 id={id} className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-black sm:text-4xl dark:text-white">
          {title}
        </h2>
        {intro !== undefined && <p className="mt-3 text-black/65 dark:text-white/65">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
