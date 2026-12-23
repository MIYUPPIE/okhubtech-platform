/**
 * Class strings and layout rules shared by the services pages, so the eleven
 * pages and the index cannot drift apart in type, spacing or colour.
 *
 * Import-free: safe in server and client components alike.
 */

export const eyebrow = "text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50";
export const body = "text-black/70 dark:text-white/70";
export const cardTitle = "font-display text-xl font-semibold text-black dark:text-white";
export const card = "rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5";
export const chip =
  "inline-flex items-center gap-2 rounded-full border border-black/12 bg-white/70 px-3.5 py-1.5 text-sm text-black transition hover:border-black/40 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-white/40";
/** A gold number badge: fill colour with black text, per the theme rules. */
export const badge =
  "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-primary font-display text-sm font-semibold text-black";

/**
 * Bento spans for a three-column grid: widen one or two cards so every row
 * is full, whatever the count.
 *
 *   count % 3 === 0  no card widens
 *   count % 3 === 2  the first card spans two columns
 *   count % 3 === 1  the first and fourth span two (a lone card spans three)
 *
 * Rows then read 2+1, 1+2, 1+1+1 ... with no hole at the end.
 */
export function bentoSpan(index: number, count: number): string {
  if (count === 1) return "lg:col-span-3";
  const rest = count % 3;
  if (rest === 2 && index === 0) return "lg:col-span-2";
  if (rest === 1 && (index === 0 || index === 3)) return "lg:col-span-2";
  return "";
}

/** Two-digit step numbers: 01, 02 ... */
export const stepNo = (i: number): string => String(i + 1).padStart(2, "0");
