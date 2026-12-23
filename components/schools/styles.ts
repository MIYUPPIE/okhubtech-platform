/**
 * Class strings shared by the /schools sections, so every card, row and label
 * matches. Industrial clarity (docs/design/industrial-clarity.md): one white
 * card with a hairline, numbered rows for lists, body text at 17px or more.
 */

export const eyebrow = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
/** Body copy colour; the size is the 17px base unless a caller sets one. */
export const body = "text-black/70 dark:text-white/70";
export const heading = "font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white";
export const subheading =
  "font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white";

/** A numbered list row: number, content, optional right-hand detail. Last row closes with a hairline. */
export const row =
  "grid grid-cols-[3.5rem_1fr] items-baseline gap-x-6 gap-y-4 border-t border-[#d6d6d1] py-7 last:border-b sm:grid-cols-[4rem_1fr] dark:border-white/10";
/** The row's number. */
export const rowNumber = "text-sm tabular-nums text-black/50 dark:text-white/50";
/** A row's title. */
export const rowTitle = "font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] sm:text-3xl dark:text-white";

/** Kit slug to display name, from whichever catalogue the page was built with. */
export type KitNames = Readonly<Record<string, string>>;
