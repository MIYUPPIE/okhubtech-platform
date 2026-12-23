import { badge, body, cardTitle, stepNo } from "./ui";

export type ProcessStep = { readonly title: string; readonly detail: string };

/**
 * A numbered process as a connected track: each gold badge sits on its card's
 * top edge, and on wide screens a hairline rail joins them across the row.
 *
 * Plain markup, no hooks: renders in server and client components.
 */
export default function ProcessSteps({ steps }: { steps: readonly ProcessStep[] }) {
  const cols =
    steps.length >= 5 ? "lg:grid-cols-5" : steps.length === 4 ? "lg:grid-cols-4" : steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";

  return (
    <div className="relative mt-12">
      <span
        className="pointer-events-none absolute inset-x-6 top-0 hidden h-px bg-gradient-to-r from-transparent via-black/20 to-transparent lg:block dark:via-white/25"
        aria-hidden="true"
      />
      <ol className={`grid gap-x-4 gap-y-10 md:grid-cols-2 ${cols}`}>
        {steps.map((s, i) => (
          <li
            key={s.title}
            className="relative flex flex-col rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5"
          >
            <span className={`${badge} -mt-10 ring-4 ring-white dark:ring-[#050505]`} aria-hidden="true">
              {stepNo(i)}
            </span>
            <h3 className={`mt-4 ${cardTitle}`}>
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h3>
            <p className={`mt-2 text-sm leading-6 ${body}`}>{s.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
