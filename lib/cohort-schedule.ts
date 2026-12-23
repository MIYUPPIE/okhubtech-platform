/**
 * When the 4IR Bootcamp meets, read from its timetables and never typed.
 *
 * The timetable stores clock times the way the admin types them ("12:00 to
 * 12:20", "1:40 to 2:40": 1:00 to 6:59 are afternoon, see clockMinutes).
 * These helpers turn them into what a parent reads ("12pm to 3pm",
 * "12:00pm to 12:20pm"), so the registration band, the header bar and the
 * timetable itself always agree with the document the page was built from.
 */

import { clockMinutes, type Timetable } from "./bootcamp-page.ts";

/** 720 -> "12pm", 820 -> "1:40pm", 570 -> "9:30am". `full` keeps ":00". */
export function clockLabel(minutes: number, full = false): string {
  if (!Number.isFinite(minutes)) return "";
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const suffix = h24 < 12 ? "am" : "pm";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return m === 0 && !full ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

/** "12:00 to 12:20" -> "12:00pm to 12:20pm". Anything unreadable comes back unchanged. */
export function slotLabel(time: string): string {
  const parts = time.split(" to ");
  if (parts.length !== 2) return time;
  const [a, b] = parts.map(clockMinutes) as [number, number];
  if (!Number.isFinite(a) || !Number.isFinite(b)) return time;
  return `${clockLabel(a, true)} to ${clockLabel(b, true)}`;
}

/** First start to last finish of one timetable: "12pm to 3pm". Empty when it has no readable slot. */
export function sessionHours(table: Pick<Timetable, "slots">): string {
  const times = table.slots.flatMap((s) => s.time.split(" to ").map(clockMinutes)).filter(Number.isFinite);
  if (times.length === 0) return "";
  return `${clockLabel(Math.min(...times))} to ${clockLabel(Math.max(...times))}`;
}

/**
 * One line for every timetable, e.g.
 * "Saturdays in term and Monday to Friday in the holidays, 12pm to 3pm".
 * When the tables keep different hours, each gets its own.
 */
export function cohortSchedule(tables: readonly Timetable[]): string {
  if (tables.length === 0) return "";
  const hours = tables.map(sessionHours);
  const when = tables.map((t) => `${t.when} ${termPhrase(t.label)}`.trim());
  if (new Set(hours).size === 1) return `${joinAnd(when)}, ${hours[0]}`;
  return joinAnd(when.map((w, i) => `${w}, ${hours[i]}`));
}

/** "Saturdays in term and Monday to Friday in the holidays": the days alone, no hours. */
export function cohortDays(tables: readonly Timetable[]): string {
  return joinAnd(tables.map((t) => `${t.when} ${termPhrase(t.label)}`.trim()));
}

/** "During school term" -> "in term", "During school holidays" -> "in the holidays", else lower-cased. */
function termPhrase(label: string): string {
  if (/holiday/i.test(label)) return "in the holidays";
  if (/term/i.test(label)) return "in term";
  return label.toLowerCase();
}

function joinAnd(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
