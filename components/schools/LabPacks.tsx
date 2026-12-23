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
    <dl className="mt-4 space-y-1.5 text-sm">
      {lines.map((l) => (
        <div key={`${l.kit}-${l.variant ?? ""}`} className="flex justify-between gap-4">
          <dt className={body}>
            {l.qty} x{" "}
            <Link href={`/kits#${l.kit}`} className="underline underline-offset-4 hover:opacity-70">
              {lineLabel(l, kitNames)}
            </Link>
          </dt>
          <dd className="shrink-0 text-black/70 dark:text-white/70">{naira(unitPrice(l) * l.qty)}</dd>
        </div>
      ))}
      {t.rate > 0 && (
        <div className="flex justify-between gap-4">
          <dt className="text-gold-ink">School discount, {Math.round(t.rate * 100)}%</dt>
          <dd className="shrink-0 text-gold-ink">-{naira(t.saving)}</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between gap-4 border-t border-black/10 pt-3 dark:border-white/10">
        <dt className="font-medium text-black dark:text-white">Total</dt>
        <dd className="font-display text-2xl font-semibold tracking-[-0.02em] text-black dark:text-white">{naira(t.net)}</dd>
      </div>
    </dl>
  );
}

/** The photo of a pack's first kit, on its white ground. */
function PackPhoto({ lines, kitNames }: { lines: readonly PackLine[]; kitNames: KitNames }) {
  const first = lines[0];
  if (first === undefined) return null;
  const photo = kitImage(first.kit);
  return (
    <div className="relative -mx-6 -mt-6 mb-5 aspect-[16/9] border-b border-black/10 bg-white dark:border-white/10">
      <Image
        src={photo.thumb ?? photo.src}
        alt={`Contents of the ${kitNames[first.kit] ?? first.kit} kit laid out on white`}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
        className="object-contain p-3"
      />
    </div>
  );
}

export function LabPackGrid({ kitNames }: { kitNames: KitNames }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {LAB_PACKS.map((p) => (
        <li key={p.key}>
          <SpotlightCard className="flex h-full flex-col">
            <PackPhoto lines={p.lines} kitNames={kitNames} />
            <span className={eyebrow}>{p.level}</span>
            <h3 className={`mt-2 ${heading}`}>{p.title}</h3>
            <p className={`mt-2 text-sm ${body}`}>{p.blurb}</p>
            <p className="mt-2 text-xs text-black/50 dark:text-white/50">{p.chapters}</p>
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
    <SpotlightCard className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
      <div>
        <span className={eyebrow}>Teachers</span>
        <h3 className={`mt-2 ${heading}`}>Kits for the 3-day intensive</h3>
        <p className={`mt-2 text-sm ${body}`}>Six teachers, two to a kit set: a starter kit and a robot car per pair.</p>
      </div>
      <PackTable lines={THREE_DAY_KIT_LINES} kitNames={kitNames} />
    </SpotlightCard>
  );
}
