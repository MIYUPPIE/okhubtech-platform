/**
 * Class strings shared by the services pages, so the eleven pages and the
 * index cannot drift apart in type, spacing or colour. The values follow
 * docs/design/industrial-clarity.md: ink on paper, hairline rules, numbered
 * rows for lists, gold left to the primary button.
 *
 * Import-free: safe in server and client components alike.
 */

/** Small uppercase label above a heading. */
export const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
/** Secondary copy colour; pair with a size (text-base or text-lg). */
export const body = "text-black/70 dark:text-white/70";
/** h3 or card title. */
export const cardTitle = "font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white";
/** h3 in a numbered row: one step larger from sm up. */
export const rowTitle = "font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white";
/** A row's number (01, 02 ...). */
export const rowNo = "font-display text-sm tabular-nums text-black/50 dark:text-white/50";
/** One hairline between rows; the list's last row closes with a second. */
export const rule = "border-t border-[#d6d6d1] last:border-b dark:border-white/10";
/** A lucide icon at rest. */
export const icon = "h-5 w-5 shrink-0 text-black/60 dark:text-white/60";
/** Keyboard focus on a link block: an ink outline, never gold. */
export const focusRing =
  "rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white";
/** An arrow that nudges when its row or card is hovered. */
export const arrow =
  "h-5 w-5 shrink-0 text-black/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0e0e0e] motion-reduce:transition-none dark:text-white/40 dark:group-hover:text-white";

/** Two-digit step numbers: 01, 02 ... */
export const stepNo = (i: number): string => String(i + 1).padStart(2, "0");
