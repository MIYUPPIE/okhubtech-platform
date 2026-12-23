import Image from "next/image";
import Link from "next/link";

import SpotlightCard from "@/components/site/SpotlightCard";
import { LAB_PACKS, THREE_DAY_KIT_LINES, naira, packTotal, unitPrice, type PackLine } from "@/lib/kits";
import { kitImage } from "@/lib/media";

import { body, eyebrow, heading, type KitNames } from "./styles";

/**
 * Lab packs. Totals are computed in code by packTotal() from lib/kits.ts, the
 * same arithmetic scripts/verify-kits.mjs checks against the schools PDF, so
 * the page and the document a school holds agree to the naira. Kit names come
 * from the catalogue the page was built with.
 */

function lineLabel(line: PackLine, kitNames: KitNames): string {
  const name = kitNames[line.kit] ?? line.kit;
  return line.variant === undefined ? name : `${name} (${line.variant.toLowerCase()})`;
}

function PackTable({ lines, kitNames }: { lines: readonly PackLine[]; kitNames: KitNames }) {
  const t = packTotal(lines);
  return (
    <dl className="mt-6 space-y-2 border-t border-[#d6d6d1] pt-5 text-base dark:border-white/10">
      {lines.map((l) => (
        <div key={`${l.kit}-${l.variant ?? ""}`} className="flex justify-between gap-4">
          <dt className={body}>
            {l.qty} x{" "}
            <Link href={`/kits#${l.kit}`} className="underline underline-offset-4 hover:opacity-70">
              {lineLabel(l, kitNames)}
            </Link>
          </dt>
          <dd className="shrink-0 tabular-nums text-black/70 dark:text-white/70">{naira(unitPrice(l) * l.qty)}</dd>
        </div>
      ))}
      {t.rate > 0 && (
        <div className="flex justify-between gap-4">
          <dt className="font-medium text-[#0e0e0e] dark:text-white">School discount, {Math.round(t.rate * 100)}%</dt>
          <dd className="shrink-0 font-medium tabular-nums text-[#0e0e0e] dark:text-white">-{naira(t.saving)}</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between gap-4 border-t border-[#d6d6d1] pt-4 dark:border-white/10">
        <dt className="font-medium text-[#0e0e0e] dark:text-white">Total</dt>
        <dd className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#0e0e0e] tabular-nums dark:text-white">{naira(t.net)}</dd>
      </div>
    </dl>
  );
}

/** The photo of a pack's first kit, on its white ground, run to the card's edges. */
function PackPhoto({ lines, kitNames }: { lines: readonly PackLine[]; kitNames: KitNames }) {
  const first = lines[0];
  if (first === undefined) return null;
  const photo = kitImage(first.kit);
  return (
    <div className="relative -mx-7 -mt-7 mb-6 aspect-[16/9] overflow-hidden rounded-t-xl border-b border-[#d6d6d1] bg-white dark:border-white/10">
      <Image
        src={photo.thumb ?? photo.src}
        alt={`Contents of the ${kitNames[first.kit] ?? first.kit} kit laid out on white`}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-contain p-3"
      />
    </div>
  );
}

export function LabPackGrid({ kitNames }: { kitNames: KitNames }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {LAB_PACKS.map((p) => (
        <li key={p.key}>
          <SpotlightCard className="flex h-full flex-col">
            <PackPhoto lines={p.lines} kitNames={kitNames} />
            <span className={eyebrow}>{p.level}</span>
            <h3 className={`mt-3 ${heading}`}>{p.title}</h3>
            <p className={`mt-3 text-base ${body}`}>{p.blurb}</p>
            <p className="mt-3 text-sm text-black/55 dark:text-white/55">{p.chapters}</p>
            <div className="mt-auto">
              <PackTable lines={p.lines} kitNames={kitNames} />
            </div>
          </SpotlightCard>
        </li>
      ))}
    </ul>
  );
}

export function IntensiveKits({ kitNames }: { kitNames: KitNames }) {
  return (
    <SpotlightCard className="grid gap-x-10 gap-y-2 md:grid-cols-2 md:items-end">
      <div>
        <span className={eyebrow}>Teachers</span>
        <h3 className={`mt-3 ${heading}`}>Kits for the 3-day intensive</h3>
        <p className={`mt-3 text-base ${body}`}>Six teachers, two to a kit set: a starter kit and a robot car per pair.</p>
      </div>
      <PackTable lines={THREE_DAY_KIT_LINES} kitNames={kitNames} />
    </SpotlightCard>
  );
}
