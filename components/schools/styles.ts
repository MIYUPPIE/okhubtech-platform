/** Class strings shared by the /schools sections, so every card and label matches. */

export const card = "rounded-3xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5";
export const eyebrow = "text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50";
export const body = "text-black/70 dark:text-white/70";
export const heading = "font-display text-xl font-semibold text-black dark:text-white";
export const subheading = "font-display text-2xl font-semibold tracking-[-0.02em] text-black dark:text-white";

/** Kit slug to display name, from whichever catalogue the page was built with. */
export type KitNames = Readonly<Record<string, string>>;
