/**
 * The sections of /bootcamp that describe the enrolling cohort. Every word
 * and number comes from the "bootcamp" document (lib/bootcamp-page.ts, or the
 * admin's copy), already token-filled by the page; these components only lay
 * it out, in the Industrial clarity direction (docs/design/industrial-clarity.md):
 * numbered rows for lists, hairline tables, one white card for things with a price.
 */

import { Check, Laptop, Minus } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { body, eyebrow, heading, row, rowNumber, rowTitle } from "@/components/schools/styles";
import { naira, type BootcampContent, type BootcampStep } from "@/lib/bootcamp-page";
import { sessionHours, slotLabel } from "@/lib/cohort-schedule";

type Copy = BootcampContent;

const rule = "border-[#d6d6d1] dark:border-white/10";
const th = `border-b ${rule} py-3 pr-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55`;
const td = `border-b ${rule} py-4 pr-4 align-top text-base`;
const chip = `rounded-full border px-3 py-1 text-sm text-black/75 dark:text-white/75 ${rule}`;
const pad = (n: number) => String(n).padStart(2, "0");

/** Numbered rows: a title and one line each. */
function StepRows({ steps }: { steps: readonly BootcampStep[] }) {
  return (
    <ol>
      {steps.map((s, i) => (
        <li key={s.title} className={row}>
          <span className={rowNumber}>{pad(i + 1)}</span>
          <div>
            <h3 className={rowTitle}>{s.title}</h3>
            <p className={`mt-3 text-base ${body}`}>{s.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The headline figures and the laptop line, under the hero. */
export function CohortFacts({ hero }: { hero: Copy["hero"] }) {
  return (
    <div className={`mt-12 border-t pt-8 ${rule}`}>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
        {hero.facts.map((x) => (
          <div key={x.label} className="flex flex-col">
            <dt className={`order-2 mt-2 text-sm ${body}`}>{x.label}</dt>
            <dd className="order-1 font-display text-3xl font-semibold tracking-[-0.03em] text-[#0e0e0e] sm:text-4xl dark:text-white">{x.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 flex items-center gap-3 text-base font-medium text-[#0e0e0e] dark:text-white">
        <Laptop className="h-5 w-5 shrink-0 text-black/60 dark:text-white/60" aria-hidden />
        {hero.laptopNote}
      </p>
    </div>
  );
}

/** The promises, as numbered rows. */
export function PromiseRows({ promises }: { promises: Copy["promises"] }) {
  return <StepRows steps={promises.items} />;
}

/** Experience to Present, then the "elsewhere / here" contrast. */
export function MethodSteps({ method }: { method: Copy["method"] }) {
  return (
    <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <StepRows steps={method.steps} />
      </div>
      <div className="lg:col-span-5">
        <table className="w-full">
          <caption className={`pb-4 text-left ${eyebrow}`}>{method.contrastCaption}</caption>
          <thead>
            <tr>
              <th scope="col" className={th}>Elsewhere</th>
              <th scope="col" className={th}>Here</th>
            </tr>
          </thead>
          <tbody>
            {method.contrast.map((r) => (
              <tr key={r.here}>
                <td className={`${td} text-black/50 dark:text-white/50`}>{r.usual}</td>
                <td className={`${td} font-medium text-[#0e0e0e] dark:text-white`}>{r.here}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** The weeks, grouped by month. */
export function CurriculumMonths({ curriculum }: { curriculum: Copy["curriculum"] }) {
  return (
    <ol>
      {curriculum.months.map((m) => (
        <li key={m.id} id={m.id} className={`grid scroll-mt-28 gap-x-6 gap-y-8 border-t py-12 last:border-b lg:grid-cols-12 ${rule}`}>
          <div className="lg:col-span-4">
            <p className={eyebrow}>Month {m.month}: {m.theme}</p>
            <h3 className={`mt-3 ${rowTitle}`}>{m.title}</h3>
            <p className={`mt-5 text-base ${body}`}>
              <span className="font-semibold text-[#0e0e0e] dark:text-white">Real-world challenge. </span>
              {m.challenge}
            </p>
            {m.extras !== undefined && m.extras.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label={`Month ${m.month} also covers`}>
                {m.extras.map((x) => (
                  <li key={x} className={chip}>{x}</li>
                ))}
              </ul>
            )}
            {m.note !== undefined && <p className={`mt-5 text-sm ${body}`}>{m.note}</p>}
          </div>
          <div className="lg:col-span-8">
            <table className="w-full table-fixed">
              <thead>
                <tr>
                  <th scope="col" className={`${th} w-16 sm:w-20`}>Week</th>
                  <th scope="col" className={`${th} sm:w-[52%]`}>What they do</th>
                  <th scope="col" className={`${th} hidden sm:table-cell`}>What they take away</th>
                </tr>
              </thead>
              <tbody>
                {m.weeks.map((w) => (
                  <tr key={w.week}>
                    <td className={`${td} tabular-nums text-black/50 dark:text-white/50`}>{pad(w.week)}</td>
                    <td className={`${td} ${body}`}>
                      {w.activity}
                      <span className="mt-1 block font-medium text-[#0e0e0e] sm:hidden dark:text-white">{w.output}</span>
                    </td>
                    <td className={`${td} hidden font-medium text-[#0e0e0e] sm:table-cell dark:text-white`}>{w.output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** One table per timetable: term Saturdays, holiday weekdays. */
export function TimetableTables({ timetable }: { timetable: Copy["timetable"] }) {
  return (
    <div className="grid gap-x-6 gap-y-12 lg:grid-cols-2">
      {timetable.tables.map((t) => (
        <div key={t.id}>
          <p className={eyebrow}>{t.label}</p>
          <h3 className={`mt-3 ${heading}`}>{t.when}</h3>
          {sessionHours(t) !== "" && <p className={`mt-1 text-lg tabular-nums ${body}`}>{sessionHours(t)}</p>}
          <table className="mt-6 w-full">
            <thead>
              <tr>
                <th scope="col" className={`${th} w-48`}>Time</th>
                <th scope="col" className={th}>Activity</th>
              </tr>
            </thead>
            <tbody>
              {t.slots.map((s) => (
                <tr key={s.time}>
                  <td className={`${td} whitespace-nowrap tabular-nums ${body}`}>{slotLabel(s.time)}</td>
                  <td className={`${td} ${s.kind === "break" ? "text-black/50 dark:text-white/50" : "text-[#0e0e0e] dark:text-white"}`}>
                    {s.activity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

/** Laptop specification, the software list, and what the laptop is for. */
export function LaptopRequirement({ laptop }: { laptop: Copy["laptop"] }) {
  return (
    <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
      <div className="overflow-x-auto lg:col-span-7">
        <table className="w-full min-w-[480px]">
          <caption className={`pb-4 text-left ${eyebrow}`}>Laptop specification</caption>
          <thead>
            <tr>
              <th scope="col" className={th}>Part</th>
              <th scope="col" className={th}>Minimum</th>
              <th scope="col" className={th}>Recommended</th>
            </tr>
          </thead>
          <tbody>
            {laptop.spec.map((s) => (
              <tr key={s.part}>
                <th scope="row" className={`${td} text-left font-medium text-[#0e0e0e] dark:text-white`}>{s.part}</th>
                <td className={`${td} ${body}`}>{s.minimum}</td>
                <td className={`${td} ${body}`}>{s.recommended}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className={`mt-12 ${eyebrow}`}>Installed before the first session</p>
        <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">
          {laptop.software.map((s) => (
            <li key={s.name} className={`flex items-baseline justify-between gap-4 border-b py-3 ${rule}`}>
              <span className="font-medium text-[#0e0e0e] dark:text-white">{s.name}</span>
              <span className={`text-sm ${body}`}>{s.purpose}</span>
            </li>
          ))}
        </ul>
        <p className={`mt-4 text-sm ${body}`}>{laptop.softwareNote}</p>
      </div>

      <div className="lg:col-span-5">
        <p className={eyebrow}>What the laptop is for</p>
        <ul className="mt-4">
          {laptop.uses.map((u) => (
            <li key={u} className={`flex items-start gap-3 border-b py-3 text-base ${rule} ${body}`}>
              <Check className="mt-1 h-4 w-4 shrink-0 text-black/60 dark:text-white/60" aria-hidden />
              {u}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Teach-to-learn, the rules, how marks are given and the portfolio. */
export function TeachToLearn({ teach }: { teach: Copy["teach"] }) {
  return (
    <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <StepRows steps={teach.steps} />
      </div>

      <div className="space-y-12 lg:col-span-5">
        <div>
          <p className={eyebrow}>The rules</p>
          <ol className="mt-4">
            {teach.rules.map((r, i) => (
              <li key={r} className={`flex gap-4 border-b py-3 text-base ${rule}`}>
                <span className={rowNumber}>{i + 1}</span>
                <span className="text-[#0e0e0e] dark:text-white">{r}</span>
              </li>
            ))}
          </ol>
          <p className={`mt-4 text-sm ${body}`}>{teach.rulesNote}</p>
        </div>

        <table className="w-full">
          <caption className={`pb-4 text-left ${eyebrow}`}>How each student is marked</caption>
          <tbody>
            {teach.assessment.map((a) => (
              <tr key={a.area}>
                <th scope="row" className={`${td} text-left font-normal ${body}`}>{a.area}</th>
                <td className={`${td} pr-0 text-right font-medium tabular-nums text-[#0e0e0e] dark:text-white`}>{a.weight}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={`text-sm ${body}`}>{teach.assessmentNote}</p>

        <div>
          <p className={eyebrow}>Each student&apos;s portfolio holds</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {teach.portfolio.map((p) => (
              <li key={p} className={chip}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Competitions, the points table and the end-of-cohort prizes. */
export function ChallengesAndPoints({ challenges }: { challenges: Copy["challenges"] }) {
  return (
    <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <StepRows steps={challenges.events} />
      </div>
      <div className="space-y-12 lg:col-span-5">
        <table className="w-full">
          <caption className={`pb-4 text-left ${eyebrow}`}>Points</caption>
          <tbody>
            {challenges.points.map((p) => (
              <tr key={p.achievement}>
                <th scope="row" className={`${td} text-left font-normal ${body}`}>{p.achievement}</th>
                <td className={`${td} pr-0 text-right font-medium tabular-nums text-[#0e0e0e] dark:text-white`}>{p.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div>
          <p className={eyebrow}>Prizes at the end of the cohort</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {challenges.prizes.map((a) => (
              <li key={a} className={chip}>{a}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Tuition and admission, what tuition covers, and what it does not. */
export function FeesAndAdmission({ fees, cohort }: { fees: Copy["fees"]; cohort: Copy["cohort"] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SpotlightCard>
        <p className={eyebrow}>Tuition</p>
        <p className="mt-4 font-display text-5xl font-semibold tracking-[-0.03em] text-[#0e0e0e] dark:text-white">
          {naira(cohort.tuitionNaira)}
        </p>
        <p className={`mt-2 text-base ${body}`}>Per student, for the full {cohort.months} months.</p>
        <p className={`mt-8 ${eyebrow}`}>Admission</p>
        <ul className="mt-3">
          {fees.admission.map((a) => (
            <li key={a} className={`border-b py-2 text-base ${rule} ${body}`}>{a}</li>
          ))}
        </ul>
      </SpotlightCard>
      <SpotlightCard>
        <p className={eyebrow}>Tuition includes</p>
        <ul className="mt-4">
          {fees.includes.map((x) => (
            <li key={x} className={`flex items-start gap-3 border-b py-3 text-base text-[#0e0e0e] dark:text-white ${rule}`}>
              <Check className="mt-1 h-4 w-4 shrink-0 text-black/60 dark:text-white/60" aria-hidden />
              {x}
            </li>
          ))}
        </ul>
      </SpotlightCard>
      <SpotlightCard>
        <p className={eyebrow}>Not included</p>
        <ul className="mt-4">
          {fees.excludes.map((x) => (
            <li key={x} className={`flex items-start gap-3 border-b py-3 text-base ${rule} ${body}`}>
              <Minus className="mt-1 h-4 w-4 shrink-0 text-black/60 dark:text-white/60" aria-hidden />
              {x}
            </li>
          ))}
        </ul>
        <p className={`mt-6 text-sm ${body}`}>{fees.excludesNote}</p>
      </SpotlightCard>
    </div>
  );
}

/** The optional store packages, then how buying works. */
export function StorePackages({ store }: { store: Copy["store"] }) {
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2">
        {store.packages.map((p) => (
          <SpotlightCard key={p.id} id={`store-${p.id}`} className="flex flex-col">
            <h3 className={heading}>{p.name}</h3>
            <p className="mt-3 text-lg font-medium tabular-nums text-[#0e0e0e] dark:text-white">
              {naira(p.priceMin)} to {naira(p.priceMax)}
            </p>
            <p className={`text-sm ${body}`}>Guide price</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {p.contents.map((c) => (
                <li key={c} className={chip}>{c}</li>
              ))}
            </ul>
          </SpotlightCard>
        ))}
      </div>
      <ol className="mt-12">
        {store.how.map((s, i) => (
          <li key={s} className={row}>
            <span className={rowNumber}>{pad(i + 1)}</span>
            <p className={`text-lg ${body}`}>{s}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
