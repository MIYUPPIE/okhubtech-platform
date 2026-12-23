import { body, rowNo, rowTitle, rule, stepNo } from "./ui";

export type ProcessStep = { readonly title: string; readonly detail: string };

/**
 * A numbered process as rows: number, step title, and its detail beside it
 * on wide screens (under it on narrow ones), hairlines between.
 *
 * Plain markup, no hooks: renders in server and client components.
 */
export default function ProcessSteps({ steps }: { steps: readonly ProcessStep[] }) {
  return (
    <ol className="mt-12">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={`grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-6 gap-y-3 py-7 sm:grid-cols-[4rem_minmax(0,1fr)] lg:grid-cols-[4rem_minmax(0,5fr)_minmax(0,6fr)] ${rule}`}
        >
          <span className={rowNo} aria-hidden="true">
            {stepNo(i)}
          </span>
          <h3 className={rowTitle}>
            <span className="sr-only">Step {i + 1}: </span>
            {s.title}
          </h3>
          <p className={`col-start-2 text-base leading-7 lg:col-start-3 ${body}`}>{s.detail}</p>
        </li>
      ))}
    </ol>
  );
}
